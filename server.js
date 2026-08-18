import express from "express";
import axios from "axios";
import * as cheerio from "cheerio";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.disable("x-powered-by");

// Servir frontend compilado
app.use(express.static(path.join(__dirname, "frontend", "dist"), {
    etag: true,
    setHeaders: (res, filePath) => {
        if (filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-cache");
        } else {
            res.setHeader("Cache-Control", "public, max-age=3600");
        }
    },
}));

const PORT = process.env.PORT || 3000;
const CACHE_DURATION_MS = 2 * 60 * 1000;
const DATA_DIR = path.join(__dirname, "data");
const HISTORY_FILE = path.join(DATA_DIR, "kill_history.json");

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Configuração oficial dos bosses de respawn do MegaMU
const BOSS_CONFIG = {
    "Selupan":        { name: "Selupan",         type: "fixed",  min: 34 },
    "Nightmare":      { name: "Nightmare",        type: "fixed",  min: 40 },
    "Nix":            { name: "Nix",              type: "fixed",  min: 130 },
    "Lord of Ferea":  { name: "Lord Ferea",       type: "window", min: 80,  max: 102 },
    "God of Darkness":{ name: "God of Darkness",  type: "window", min: 72,  max: 168 },
    "Core Magriffy":  { name: "Core Magriffy",    type: "window", min: 85,  max: 93  },
    "Lord Silvester": { name: "Lord Silvester",   type: "window", min: 48,  max: 72  },
};

// Invasão de Aniversário (10 Anos)
const INVASION_MAPS = ["lorencia", "devias", "noria"];

function isInvasionKill(mapa) {
    if (!mapa) return false;
    const m = mapa.trim().toLowerCase();
    return INVASION_MAPS.some(invMap => m.includes(invMap));
}

function parseData(str) {
    if (!str) return null;
    str = str.trim();
    const p = str.split(" ");
    if (p.length !== 2) return null;
    const d = p[0].split("/");
    const h = p[1].split(":");
    if (d.length !== 3 || h.length !== 3) return null;
    return new Date(
        Number(d[2]), Number(d[1]) - 1, Number(d[0]),
        Number(h[0]), Number(h[1]), Number(h[2])
    );
}

// Carregar histórico persistente
function loadKillHistory() {
    try {
        if (fs.existsSync(HISTORY_FILE)) {
            const raw = fs.readFileSync(HISTORY_FILE, "utf-8");
            return JSON.parse(raw);
        }
    } catch (e) {
        console.warn("Aviso ao ler histórico:", e.message);
    }
    return [];
}

// Salvar histórico persistente
function saveKillHistory(history) {
    try {
        fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2), "utf-8");
    } catch (e) {
        console.error("Erro ao salvar histórico:", e.message);
    }
}

let killHistory = loadKillHistory();
let cachedBosses = [];
let cacheUpdatedAt = 0;
let refreshInProgress = null;

async function atualizarBosses() {
    if (refreshInProgress) return refreshInProgress;

    refreshInProgress = (async () => {
        try {
            const latest = {};
            const historyMap = new Map();

            // Indexar histórico existente para busca O(1)
            killHistory.forEach(item => {
                const id = `${item.boss}|${item.server}|${item.morte}|${item.player}`;
                historyMap.set(id, item);
            });

            const log = await axios.get("https://megamu.net/boss-log", {
                headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
                timeout: 10000,
                maxContentLength: 4 * 1024 * 1024,
            });

            const $ = cheerio.load(log.data);

            $("table tr").each((i, row) => {
                const td = $(row).find("td");
                if (td.length < 5) return;

                const morteTxt = $(td[0]).text().trim();
                const bossRaw  = $(td[1]).text().trim();
                const player   = $(td[2]).text().trim();
                const server   = $(td[3]).text().trim();
                const mapa     = $(td[4]).text().trim();

                const cfg = BOSS_CONFIG[bossRaw];
                if (!cfg) return;

                // Ignora se for abate de invasão de aniversário
                if (isInvasionKill(mapa)) return;

                const morte = parseData(morteTxt);
                if (!morte) return;

                const id = `${cfg.name}|${server}|${morteTxt}|${player}`;
                const entry = {
                    boss: cfg.name,
                    server,
                    map: mapa,
                    player: player || "Desconhecido",
                    morte: morteTxt,
                    morteDate: morte.toISOString(),
                    timestamp: morte.getTime(),
                };

                // Salvar no histórico de longo prazo se for novo
                if (!historyMap.has(id)) {
                    historyMap.set(id, entry);
                    killHistory.push(entry);
                }

                // Radar de Último Abate para o Respawn
                const key = cfg.name + "|" + server;
                if (!latest[key] || morte > latest[key].morteDateObj) {
                    const spawnMin = new Date(morte.getTime() + cfg.min * 3600000);
                    const spawnMax = cfg.type === "window"
                        ? new Date(morte.getTime() + cfg.max * 3600000)
                        : null;

                    latest[key] = {
                        boss:     cfg.name,
                        type:     cfg.type,
                        player,
                        server,
                        map:      mapa,
                        morte:    morteTxt,
                        morteDateObj: morte,
                        morteDate: morte.toISOString(),
                        spawnMin: spawnMin.toISOString(),
                        spawnMax: spawnMax ? spawnMax.toISOString() : null,
                        spawn:    spawnMin.toISOString(),
                    };
                }
            });

            // Ordenar histórico do mais recente para o mais antigo
            killHistory.sort((a, b) => b.timestamp - a.timestamp);
            saveKillHistory(killHistory);

            const resultado = Object.values(latest).map(item => {
                const { morteDateObj, ...clean } = item;
                return clean;
            });

            resultado.sort((a, b) => new Date(a.spawn) - new Date(b.spawn));
            cachedBosses = resultado;
            cacheUpdatedAt = Date.now();
            return resultado;
        } finally {
            refreshInProgress = null;
        }
    })();

    return refreshInProgress;
}

// Rota principal de radar de bosses
app.get("/api/bosses", async (req, res) => {
    try {
        const cacheValido = cachedBosses.length > 0 && Date.now() - cacheUpdatedAt < CACHE_DURATION_MS;
        const bosses = cacheValido ? cachedBosses : await atualizarBosses();

        const now = new Date();
        const bossesWithStatus = bosses.map(boss => {
            const spawnMin = new Date(boss.spawnMin);
            const spawnMax = boss.spawnMax ? new Date(boss.spawnMax) : null;
            let status = "";

            if (now < spawnMin) {
                status = "upcoming";
            } else if (spawnMax) {
                if (now <= spawnMax) {
                    status = "alive";
                } else {
                    status = "missed";
                }
            } else {
                status = "alive";
            }

            return { ...boss, status };
        });

        res.set("Cache-Control", "private, max-age=60");
        res.json({ bosses: bossesWithStatus, updatedAt: cacheUpdatedAt, cached: cacheValido });
    } catch (e) {
        console.error("Erro ao consultar bosses:", e.message);
        res.status(502).json({ erro: "Não foi possível atualizar o log de bosses." });
    }
});

// Rota de Estatísticas e Hall da Fama (Quem matou mais)
app.get("/api/rankings", async (req, res) => {
    try {
        if (cachedBosses.length === 0 || Date.now() - cacheUpdatedAt >= CACHE_DURATION_MS) {
            await atualizarBosses();
        }

        const { boss: filterBoss, server: filterServer } = req.query;

        // Filtrar histórico
        let filteredKills = killHistory;
        if (filterBoss && filterBoss !== "Todos") {
            filteredKills = filteredKills.filter(k => k.boss.toLowerCase() === filterBoss.toLowerCase());
        }
        if (filterServer && filterServer !== "Todos") {
            filteredKills = filteredKills.filter(k => k.server.toLowerCase() === filterServer.toLowerCase());
        }

        // 1. Ranking Geral de Jogadores
        const playerMap = {};
        const bossKillCounts = {};

        filteredKills.forEach(k => {
            const p = k.player || "Desconhecido";
            if (!playerMap[p]) {
                playerMap[p] = {
                    player: p,
                    totalKills: 0,
                    byBoss: {},
                    byServer: {},
                    lastKillDate: k.morte,
                    lastKillBoss: k.boss,
                    lastKillServer: k.server,
                };
            }
            playerMap[p].totalKills++;
            playerMap[p].byBoss[k.boss] = (playerMap[p].byBoss[k.boss] || 0) + 1;
            playerMap[p].byServer[k.server] = (playerMap[p].byServer[k.server] || 0) + 1;

            bossKillCounts[k.boss] = (bossKillCounts[k.boss] || 0) + 1;
        });

        const playerLeaderboard = Object.values(playerMap)
            .map(p => {
                // Descobrir boss favorito
                const favBoss = Object.entries(p.byBoss).sort((a, b) => b[1] - a[1])[0] || [null, 0];
                const favServer = Object.entries(p.byServer).sort((a, b) => b[1] - a[1])[0] || [null, 0];
                return {
                    player: p.player,
                    totalKills: p.totalKills,
                    favoriteBoss: favBoss[0],
                    favoriteBossKills: favBoss[1],
                    favoriteServer: favServer[0],
                    byBoss: p.byBoss,
                    lastKillDate: p.lastKillDate,
                    lastKillBoss: p.lastKillBoss,
                    lastKillServer: p.lastKillServer,
                };
            })
            .sort((a, b) => b.totalKills - a.totalKills);

        // 2. Ranking Individual por Boss
        const rankingsByBoss = {};
        Object.values(BOSS_CONFIG).forEach(cfg => {
            const bName = cfg.name;
            const bKills = killHistory.filter(k => k.boss === bName);
            const bPlayers = {};
            bKills.forEach(k => {
                bPlayers[k.player] = (bPlayers[k.player] || 0) + 1;
            });
            rankingsByBoss[bName] = Object.entries(bPlayers)
                .map(([player, kills]) => ({ player, kills }))
                .sort((a, b) => b.kills - a.kills)
                .slice(0, 10);
        });

        res.json({
            totalRecordedKills: killHistory.length,
            filteredKillsCount: filteredKills.length,
            leaderboard: playerLeaderboard,
            rankingsByBoss,
            bossKillCounts,
            recentKills: filteredKills.slice(0, 150),
        });
    } catch (e) {
        console.error("Erro ao gerar rankings:", e.message);
        res.status(500).json({ erro: "Erro ao gerar estatísticas." });
    }
});

app.listen(PORT, () => {
    console.log("\n==================================");
    console.log("Boss Tracker MegaMU iniciado");
    console.log(`http://localhost:${PORT}`);
    console.log("==================================\n");
});