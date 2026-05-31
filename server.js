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
 * 1. ENDPOINT GENERAZIONE VIDEO PRO CON OVERLAY QR2 CENTRATO (FFmpeg)
 * Riceve la richiesta, crea la sessione, timbra il video esattamente al centro e forza il download su iOS.
 */
app.post('/api/genera-video-tavolo', async (req, res) => {
    const { codice, tavolo } = req.body;
    
    sessioniTavoli[codice] = {
        tavolo: tavolo,
        formatoScelto: "video",
        sconto: 15, // Sconto di base alla creazione della sessione
        statoSocial: "In attesa di menzione..."
    };

    const cartellaAssets = path.join(__dirname, 'assets');
    const videoOriginale = path.join(cartellaAssets, 'video_promo.mp4');
    
    // Utilizzo della cartella /tmp di Render per i permessi di scrittura sul filesystem dinamico
    const qrImmagineTemporanea = path.join('/tmp', `qr_${codice}.png`);
    const videoOutputFinale = path.join('/tmp', `storia_${codice}.mp4`);

    try {
        // Generiamo il codice QR2 ad alta risoluzione in formato PNG (220px per un impatto centrale migliore)
        const linkFollower = `${req.protocol}://${req.get('host')}/riscatta?codice=${codice}`;
        await QRCode.toFile(qrImmagineTemporanea, linkFollower, {
            width: 110,
            margin: 1
        });

        // Avviamo il montaggio video con FFmpeg posizionando il QR esattamente al centro
        ffmpeg(videoOriginale)
            .input(qrImmagineTemporanea)
            .complexFilter([
                // (W-w)/2 e (H-h)/2 calcolano il centro perfetto pixel-per-pixel su qualsiasi risoluzione nativa
                '[0:v][1:v] overlay=(W-w)/2:(H-h)/2+200' 
            ])
            .videoCodec('libx264')
            .outputOptions([
                '-pix_fmt yuv420p',       // Garantisce la massima compatibilità cromatica con Safari e iOS
                '-preset ultrafast',      // Ottimizzazione CPU/RAM per prevenire Out Of Memory su Render Free
                '-tune fastdecode'
            ])
            .on('end', () => {
                // Pulizia del file QR temporaneo dal server
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                console.log(`[FFMPEG SUCCESS] Video generato con QR centrato per codice: ${codice}`);
                
                // Forziamo l'header octet-stream per costringere Safari ad avviare il prompt di download nativo
                res.setHeader('Content-Type', 'video/mp4');
                res.setHeader('Content-Disposition', `attachment; filename=storia_${codice}.mp4`);

                res.download(videoOutputFinale, `storia_${codice}.mp4`, (err) => {
                    if (err) console.error("Errore durante l'invio del file:", err);
                    // Pulizia dell'MP4 generato in /tmp per non riempire lo spazio del server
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
 * Viene chiamato da index.html solo se l'utente decide di scattare una foto in tempo reale al piatto.
 */
app.post('/api/inizia-sessione', (req, res) => {
    const { codice, tavolo, formato } = req.body;
    sessioniTavoli[codice] = {
        tavolo: tavolo,
        formatoScelto: formato,
        sconto: 15,
        statoSocial: "In attesa di menzione..."
    };
    console.log(`[SESSIONE FOTO] Creato codice ${codice} per Tavolo ${tavolo}`);
    res.json({ successo: true });
});

/**
 * 3. API INTERROGAZIONE DATI CASSA (Lenovo Flexpad)
 * Viene interrogato dallo scanner frontale del Flexpad quando il cliente mostra il QR2 finale alla cassa.
 */
app.get('/api/verifica-cassa/:codice', (req, res) => {
    const codice = req.params.codice;
    const dati = sessioniTavoli[codice];
    if (dati) {
        res.json({ trovato: true, ...dati });
    } else {
        res.json({ trovato: false, messaggio: "Codice inesistente o scaduto." });
    }
});

/**
 * 4. WEBHOOK INSTAGRAM (Simulazione Demo tramite pulsante segreto)
 * Riceve la chiamata per simulare l'aggiornamento automatico e istantaneo dello sconto al 20% sul Flexpad.
 */
app.post('/webhook/instagram', (req, res) => {
    const { codice_demo } = req.body;
    if (codice_demo && sessioniTavoli[codice_demo]) {
        sessioniTavoli[codice_demo].sconto = 20;
        sessioniTavoli[codice_demo].statoSocial = "Tag Verificato via Webhook 🟢";
        console.log(`[WEBHOOK DEMO] Aggiornato Sconto al 20% per codice: ${codice_demo}`);
        return res.status(200).send("DEMO_OK");
    }
    res.sendStatus(404);
});

// GET per la convalida iniziale dell'app nella Dashboard Meta Developers (se necessaria in futuro)
app.get('/webhook/instagram', (req, res) => {
    const VERIFY_TOKEN = "BUONISSIMO_SECRET_TOKEN";
    if (req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === VERIFY_TOKEN) {
        res.status(200).send(req.query['hub.challenge']);
    } else {
        res.sendStatus(403);
    }
});

// Rotta principale per servire la landing page del cliente
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Avvio del server sulla porta assegnata da Render o in locale sulla 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server Buonissimo attivo sulla porta ${PORT}`));
