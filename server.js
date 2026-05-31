const express = require('express');
const cors = require('cors');
const fs = require('fs');
const QRCode = require('qrcode');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
const path = require('path');
const multer = require('multer');

// Salva i file nella cartella temporanea del sistema operativo
const upload = multer({ dest: '/tmp/' });

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const app = express();
app.use(cors());
app.use(express.json()); // Gestisce solo i JSON puliti

app.use(express.static(__dirname));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

let sessioniTavoli = {}; 

/**
 * 1. ENDPOINT GENERAZIONE VIDEO PROMOZIONALE STANDARD
 */
app.post('/api/genera-video-tavolo', async (req, res) => {
    const { codice, tavolo } = req.body;
    
    sessioniTavoli[codice] = {
        tavolo: tavolo,
        formatoScelto: "video_pro",
        sconto: 15,
        statoSocial: "In attesa di menzione..."
    };

    const videoOriginale = path.join(__dirname, 'assets', 'video_promo.mp4');
    const qrImmagineTemporanea = path.join('/tmp', `qr_${codice}.png`);
    const videoOutputFinale = path.join('/tmp', `storia_${codice}.mp4`);

    try {
        const linkFollower = `${req.protocol}://${req.get('host')}/riscatta?codice=${codice}`;
        await QRCode.toFile(qrImmagineTemporanea, linkFollower, { width: 110, margin: 1 });

        ffmpeg(videoOriginale)
            .input(qrImmagineTemporanea)
            .complexFilter(['[0:v][1:v] overlay=(W/2)+160:60'])
            .videoCodec('libx264')
            .outputOptions(['-pix_fmt yuv420p', '-preset ultrafast', '-tune fastdecode', '-map_metadata -1'])
            .on('end', () => {
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                res.download(videoOutputFinale, `storia_${codice}.mp4`, (err) => {
                    if (fs.existsSync(videoOutputFinale)) fs.unlinkSync(videoOutputFinale);
                });
            })
            .on('error', (err) => {
                console.error('[FFMPEG ERROR]:', err);
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                if (fs.existsSync(videoOutputFinale)) fs.unlinkSync(videoOutputFinale);
                res.status(500).send("Errore FFmpeg");
            })
            .save(videoOutputFinale);
    } catch (error) {
        res.status(500).send("Errore Server");
    }
});

/**
 * 2. ENDPOINT ISOLATO PER RICEVERE ED ELABORARE IL VIDEO REGISTRATO LIVE
 */
app.post('/api/elabora-video-live', upload.single('video_utente'), async (req, res) => {
    const codice = req.query.codice; // Passiamo il codice nei parametri URL per non toccare il body
    
    if (!req.file) {
        console.log("[SERVER] File video live mancante nella richiesta");
        return res.status(400).send("File mancante");
    }

    console.log(`[SERVER] Ricevuto video live di ${req.file.size} bytes per codice: ${codice}`);

    const videoOriginale = req.file.path; // Il file .mov o .mp4 temporaneo salvato da multer
    const qrImmagineTemporanea = path.join('/tmp', `qr_live_${codice}.png`);
    const videoOutputFinale = path.join('/tmp', `storia_live_${codice}.mp4`);

    try {
        const linkFollower = `${req.protocol}://${req.get('host')}/riscatta?codice=${codice}`;
        await QRCode.toFile(qrImmagineTemporanea, linkFollower, { width: 110, margin: 1 });

        ffmpeg(videoOriginale)
            .input(qrImmagineTemporanea)
            .complexFilter(['[0:v][1:v] overlay=(W/2)+160:60'])
            .videoCodec('libx264')
            .outputOptions(['-pix_fmt yuv420p', '-preset ultrafast', '-tune fastdecode', '-map_metadata -1'])
            .on('end', () => {
                // Rimuovi input temporanei
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                if (fs.existsSync(videoOriginale)) fs.unlinkSync(videoOriginale);
                
                // Invia il file elaborato al browser
                res.download(videoOutputFinale, `storia_${codice}.mp4`, (err) => {
                    if (fs.existsSync(videoOutputFinale)) fs.unlinkSync(videoOutputFinale);
                });
            })
            .on('error', (err) => {
                console.error('[FFMPEG LIVE ERROR]:', err);
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                if (fs.existsSync(videoOriginale)) fs.unlinkSync(videoOriginale);
                if (fs.existsSync(videoOutputFinale)) fs.unlinkSync(videoOutputFinale);
                res.status(500).send("Errore elaborazione video live");
            })
            .save(videoOutputFinale);

    } catch (error) {
        if (fs.existsSync(videoOriginale)) fs.unlinkSync(videoOriginale);
        res.status(500).send("Errore strutturale");
    }
});

/**
 * 3. ENDPOINT INIZIALIZZAZIONE SESSIONE PER FOTO E VIDEO LIVE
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
 * 4. API VERIFICA CASSA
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
 * 5. WEBHOOK INSTAGRAM SIMULATO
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
app.listen(PORT, () => console.log(`Server attivo sulla porta ${PORT}`));
