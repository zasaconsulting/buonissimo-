const express = require('express');
const cors = require('cors');
const fs = require('fs');
const QRCode = require('qrcode');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
const path = require('path');
const multer = require('multer');

// Configura multer per salvare temporaneamente i video registrati dai clienti in /tmp
const upload = multer({ dest: '/tmp/' });

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static(__dirname));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

let sessioniTavoli = {}; 

/**
 * 1. ENDPOINT UNICO GENERAZIONE VIDEO (PRO o REGISTRATO LIVE)
 */
app.post('/api/genera-video-tavolo', upload.single('video_utente'), async (req, res) => {
    // Gestione dati sia da JSON classico che da FormData (stringhe)
    const codice = req.body.codice;
    const tavolo = req.body.tavolo;
    
    sessioniTavoli[codice] = {
        tavolo: tavolo,
        formatoScelto: req.file ? "video_live" : "video_pro",
        sconto: 15,
        statoSocial: "In attesa di menzione..."
    };

    const cartellaAssets = path.join(__dirname, 'assets');
    
    // SE l'utente ha registrato un video usa quello, ALTRIMENTI usa il video_promo.mp4 di base
    const videoOriginale = req.file ? req.file.path : path.join(cartellaAssets, 'video_promo.mp4');
    
    const qrImmagineTemporanea = path.join('/tmp', `qr_${codice}.png`);
    const videoOutputFinale = path.join('/tmp', `storia_${codice}.mp4`);

    try {
        const linkFollower = `${req.protocol}://${req.get('host')}/riscatta?codice=${codice}`;
        
        await QRCode.toFile(qrImmagineTemporanea, linkFollower, {
            width: 110,
            margin: 1
        });

        // Applichiamo il filtro geometrico per l'angolo in alto a destra
        ffmpeg(videoOriginale)
            .input(qrImmagineTemporanea)
            .complexFilter([
                '[0:v][1:v] overlay=(W/2)+160:60' 
            ])
            .videoCodec('libx264')
            .outputOptions([
                '-pix_fmt yuv420p',       
                '-preset ultrafast',      
                '-tune fastdecode',
                '-map_metadata -1'
            ])
            .on('end', () => {
                // Pulizia file temporanei
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                if (req.file && fs.existsSync(videoOriginale)) fs.unlinkSync(videoOriginale);
                
                console.log(`[FFMPEG SUCCESS] Video elaborato con QR per codice: ${codice}`);
                
                res.setHeader('Content-Type', 'video/mp4');
                res.setHeader('Content-Disposition', `attachment; filename=storia_${codice}.mp4`);

                res.download(videoOutputFinale, `storia_${codice}.mp4`, (err) => {
                    if (err) console.error("Errore invio file:", err);
                    if (fs.existsSync(videoOutputFinale)) fs.unlinkSync(videoOutputFinale);
                });
            })
            .on('error', (err) => {
                console.error('[FFMPEG CRASH]:', err);
                if (fs.existsSync(qrImmagineTemporanea)) fs.unlinkSync(qrImmagineTemporanea);
                if (req.file && fs.existsSync(videoOriginale)) fs.unlinkSync(videoOriginale);
                if (fs.existsSync(videoOutputFinale)) fs.unlinkSync(videoOutputFinale);
                res.status(500).json({ errore: "Errore compilazione video." });
            })
            .save(videoOutputFinale);

    } catch (error) {
        console.error(error);
        if (req.file && fs.existsSync(videoOriginale)) fs.unlinkSync(videoOriginale);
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
 * 3. API INTERROGAZIONE DATI CASSA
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
 * 4. WEBHOOK INSTAGRAM (Simulazione)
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
