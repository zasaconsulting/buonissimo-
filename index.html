const express = require('express');
const cors = require('cors');
const fs = require('fs');
const QRCode = require('qrcode');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
const path = require('path');

// Configura il percorso corretto per l'eseguibile binario di FFmpeg su Linux/Render
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const app = express();
app.use(cors());
app.use(express.json());

// Rende accessibili i file statici della root (index.html, cassa.html) e gli assets (video_promo.mp4)
app.use(express.static(__dirname));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Database temporaneo in memoria per la tracciabilità degli sconti dei tavoli durante la demo
let sessioniTavoli = {}; 

/**
 * 1. ENDPOINT GENERAZIONE VIDEO PRO CON OVERLAY QR2 (Risoluzione Verticale 9:16 Nativa)
 */
app.post('/api/genera-video-tavolo', async (req, res) => {
    const { codice, tavolo } = req.body;
    
    sessioniTavoli[codice] = {
        tavolo: tavolo,
        formatoScelto: "video",
        sconto: 15,
        statoSocial: "In attesa di menzione..."
    };

    const cartellaAssets = path.join(__dirname, 'assets');
    const videoOriginale = path.join(cartellaAssets, 'video_promo.mp4');
    
    const qrImmagineTemporanea = path.join('/tmp', `qr_${codice}.png`);
    const videoOutputFinale = path.join('/tmp', `storia_${codice}.mp4`);

    try {
        const linkFollower = `${req.protocol}://${req.get('host')}/riscatta?codice=${codice}`;
        
        // QR Code compatto (110px) per l'angolo del video utile
        await QRCode.toFile(qrImmagineTemporanea, linkFollower, {
            width: 110,
            margin: 1
        });

        // Avviamo la compilazione con FFmpeg forzando i metadati nativi in verticale 9:16 per Instagram
        ffmpeg(videoOriginale)
            .input(qrImmagineTemporanea)
            .complexFilter([
                // (W/2)+160 sposta a destra nell'angolo del video utile, 60 lo tiene alto eludendo le bande
                '[0:v][1:v] overlay=(W/2)+160:60' 
            ])
            .videoCodec('libx264')
            .outputOptions([
                '-pix_fmt yuv420p',         // Massima compatibilità nativa con Safari e iOS
                '-preset ultrafast',        // Evita Out of Memory sul piano Free di Render
                '-tune fastdecode',
                '-aspect 9:16',             // Forza il rapporto d'aspetto nativo verticale per le Storie
                '-metadata:s:v rotate=0'    // Blocca la rotazione errata causata dai player di Chrome/Instagram
            ])
            .on('end', () => {
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                console.log(`[FFMPEG SUCCESS] Video geometrico verticale 9:16 generato per codice: ${codice}`);
                
                res.setHeader('Content-Type', 'video/mp4');
                res.setHeader('Content-Disposition', `attachment; filename=storia_${codice}.mp4`);

                res.download(videoOutputFinale, `storia_${codice}.mp4`, (err) => {
                    if (err) console.error("Errore durante l'invio del file:", err);
                    if (fs.existsSync(videoOutputFinale)) fs.unlinkSync(videoOutputFinale);
                });
            })
            .on('error', (err) => {
                console.error('[FFMPEG CRASH]:', err);
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                if (fs.existsSync(videoOutputFinale)) fs.unlinkSync(videoOutputFinale);
                res.status(500).json({ errore: "Errore compilazione video frame." });
            })
            .save(videoOutputFinale);

    } catch (error) {
        console.error(error);
        res.status(500).json({ errore: "Errore strutturale del server." });
    }
});

/**
 * 2. ENDPOINT INIZIALIZZAZIONE SESSIONE PER OPZIONE FOTO LIVE
 */
app.post('/api/inizia-sessione', (req, res) => {
    const { codice, tavolo, formato } = req.body;
    sessioniTavoli[codice] = {
        tavolo: tavolo,
        formatoScelto: formato,
        sconto: 15,
        statoSocial: "In attesa di menzione..."
    };
    res.json({ successo: true });
});

/**
 * 3. API INTERROGAZIONE DATI CASSA (Lenovo Flexpad)
 */
app.get('/api/verifica-cassa/:codice', (req, res) => {
    const codice = req.params.codice;
    const dati = sessioniTavoli[codice];
    if (dati) {
        res.json({ trovato: true, ...dati });
    } else {
        res.json({ trovato: false, messaggio: "Codice inesistente." });
    }
});

/**
 * 4. WEBHOOK INSTAGRAM (Simulazione Demo)
 */
app.post('/webhook/instagram', (req, res) => {
    const { codice_demo } = req.body;
    if (codice_demo && sessioniTavoli[codice_demo]) {
        sessioniTavoli[codice_demo].sconto = 20;
        sessioniTavoli[codice_demo].statoSocial = "Tag Verificato via Webhook 🟢";
        return res.status(200).send("DEMO_OK");
    }
    res.sendStatus(404);
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server Buonissimo attivo sulla porta ${PORT}`));
