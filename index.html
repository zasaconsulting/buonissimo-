<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Buonissimo - Condividi e Risparmia</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
</head>
<body class="bg-gray-50 font-sans antialiased text-gray-900 min-h-screen flex flex-col justify-between">

    <header class="bg-white border-b border-gray-100 py-4 px-6 text-center shadow-sm">
        <h1 class="text-2xl font-black tracking-tight text-amber-500">BUONISSIMO</h1>
    </header>

    <main class="flex-1 max-w-md mx-auto w-full p-6 flex flex-col justify-center">
        <div class="text-center mb-6">
            <span class="inline-block bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2">
                Sessione Attiva
            </span>
            <h2 class="text-xl font-bold" id="tavolo-label">Tavolo</h2>
        </div>

        <div id="wizard-step" class="space-y-6"></div>
        <canvas id="canvas-storia" class="hidden"></canvas>
    </main>

    <footer class="py-4 text-center text-[10px] text-gray-400 border-t border-gray-100 bg-white">
        Powered by <span class="font-bold tracking-tight text-gray-600">Buonissimo Platform</span> © 2026
    </footer>

    <script>
        const urlParams = new URLSearchParams(window.location.search);
        const numeroTavolo = urlParams.get('tavolo') || "Demo";
        const urlServer = window.location.origin; 
        
        let codiceQR2Univoco = `BNSM-T${numeroTavolo}-${Math.floor(1000 + Math.random() * 9000)}`;
        
        let appState = {
            currentStep: 0,
            selectedFormat: "video", 
            fotoElaborataUrl: null,
            videoBlobReale: null, // Memorizziamo il file binario puro per lo sharing nativo
            videoBlobUrl: null
        };

        const steps = [
            {
                id: "welcome",
                title: "Sblocca il tuo Premio!",
                desc: `Ti diamo il benvenuto al Tavolo ${numeroTavolo}. Scegli come preferisci creare la tua storia di Instagram per ricevere lo Sconto di Cassa:`,
                buttonText: "Genera il mio Contenuto",
                type: "selector"
            },
            {
                id: "preview_media",
                title: "Il tuo contenuto è pronto!",
                desc: "Clicca sul pulsante sotto per attivare la condivisione nativa del tuo iPhone e pubblicare la storia.",
                buttonText: "Condividi e Procedi",
                type: "preview"
            },
            {
                id: "finish",
                title: "Grazie per aver condiviso!",
                desc: "Sessione verificata. Mostra questo codice QR2 alla cassa (avvicinalo al monitor del Flexpad) per riscuotere il tuo sconto.",
                buttonText: "Fatto",
                type: "finish"
            }
        ];

        function renderStep() {
            document.getElementById('tavolo-label').innerText = `Tavolo ${numeroTavolo}`;
            const stepData = steps[appState.currentStep];
            const container = document.getElementById("wizard-step");
            container.innerHTML = "";

            const cardWrapper = document.createElement("div");
            cardWrapper.className = "bg-white rounded-3xl p-6 shadow-xl border border-gray-100 text-center space-y-4";

            if (stepData.type === "finish") {
                cardWrapper.className = "bg-emerald-500 text-white rounded-3xl p-6 shadow-xl text-center space-y-4";
            }

            const title = document.createElement("h3");
            title.className = stepData.type === "finish" ? "text-xl font-black text-white" : "text-xl font-black text-gray-800";
            title.innerText = stepData.title;

            const desc = document.createElement("p");
            desc.className = stepData.type === "finish" ? "text-emerald-100 text-sm" : "text-gray-500 text-sm";
            desc.innerText = stepData.desc;

            cardWrapper.appendChild(title);
            cardWrapper.appendChild(desc);

            if (stepData.type === "selector") {
                const selectorContainer = document.createElement("div");
                selectorContainer.className = "grid grid-cols-2 gap-4 my-4";

                const formats = [
                    { id: "video", label: "🎥 Video PRO", desc: "Video ufficiale stampato" },
                    { id: "foto", label: "📸 Scatta Foto", desc: "Fotografa il piatto" }
                ];

                formats.forEach(f => {
                    const card = document.createElement("div");
                    const isSelected = appState.selectedFormat === f.id;
                    card.className = `p-4 rounded-2xl border-2 cursor-pointer transition-all text-left ${
                        isSelected ? "border-amber-500 bg-amber-50" : "border-gray-200 bg-white"
                    }`;
                    card.innerHTML = `<strong class="block text-sm text-gray-800">${f.label}</strong>
                                      <span class="text-xs text-gray-400">${f.desc}</span>`;
                    card.onclick = () => {
                        appState.selectedFormat = f.id;
                        renderStep();
                    };
                    selectorContainer.appendChild(card);
                });
                cardWrapper.appendChild(selectorContainer);

                if (appState.selectedFormat === "foto") {
                    const photoLabel = document.createElement("label");
                    photoLabel.htmlFor = "scatta-foto";
                    photoLabel.className = "w-full bg-amber-500 text-white font-bold py-3 px-4 rounded-xl shadow flex items-center justify-center cursor-pointer";
                    photoLabel.innerText = appState.fotoElaborataUrl ? "📸 Scatta un'altra foto" : "📸 Scatta Foto Ora";
                    
                    const photoInput = document.createElement("input");
                    photoInput.type = "file";
                    photoInput.id = "scatta-foto";
                    photoInput.accept = "image/*";
                    photoInput.capture = "environment";
                    photoInput.className = "hidden";
                    photoInput.onchange = (e) => elaboraFotoLive(e);

                    cardWrapper.appendChild(photoLabel);
                    cardWrapper.appendChild(photoInput);
                }
            }

            if (stepData.type === "preview") {
                const previewBox = document.createElement("div");
                previewBox.className = "relative rounded-2xl overflow-hidden aspect-[9/16] bg-black";

                if (appState.selectedFormat === "video") {
                    const video = document.createElement("video");
                    video.src = appState.videoBlobUrl;
                    video.autoplay = true; video.loop = true; video.muted = true; video.playsInline = true;
                    video.className = "w-full h-full object-cover";
                    previewBox.appendChild(video);
                } else {
                    const img = document.createElement("img");
                    img.src = appState.fotoElaborataUrl;
                    img.className = "w-full h-full object-cover";
                    previewBox.appendChild(img);
                }
                cardWrapper.appendChild(previewBox);
            }

            if (stepData.type === "finish") {
                const qrFinalContainer = document.createElement("div");
                qrFinalContainer.className = "bg-white p-4 rounded-2xl shadow-inner flex flex-col items-center justify-center space-y-4 my-2";
                const qrDiv = document.createElement("div");
                qrDiv.id = "qrcode-final-render";
                qrFinalContainer.appendChild(qrDiv);

                const codeText = document.createElement("div");
                codeText.className = "text-lg font-mono font-black text-gray-800";
                codeText.innerText = codiceQR2Univoco;
                qrFinalContainer.appendChild(codeText);
                cardWrapper.appendChild(qrFinalContainer);

                setTimeout(() => {
                    new QRCode(document.getElementById("qrcode-final-render"), {
                        text: codiceQR2Univoco,
                        width: 150,
                        height: 150,
                        correctLevel: QRCode.CorrectLevel.H
                    });
                }, 50);
            }

            // Tasto unico inferiore per processare le azioni degli step
            const actionBtn = document.createElement("button");
            actionBtn.className = "w-full mt-4 bg-amber-500 text-white font-bold py-4 rounded-2xl shadow-md uppercase tracking-wide text-sm";
            actionBtn.innerText = stepData.buttonText;
            actionBtn.onclick = () => handleStepAction(stepData.id);
            cardWrapper.appendChild(actionBtn);

            container.appendChild(cardWrapper);
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        // Funzione per attivare il menu di condivisione di sistema di iOS / Chrome
        async function condividiFileNativo() {
            try {
                let fileDaCondividere;

                if (appState.selectedFormat === "video") {
                    fileDaCondividere = new File([appState.videoBlobReale], `storia_${codiceQR2Univoco}.mp4`, { type: "video/mp4" });
                } else {
                    const res = await fetch(appState.fotoElaborataUrl);
                    const blob = await res.blob();
                    fileDaCondividere = new File([blob], `storia_${codiceQR2Univoco}.jpg`, { type: "image/jpeg" });
                }

                if (navigator.canShare && navigator.canShare({ files: [fileDaCondividere] })) {
                    await navigator.share({
                        files: [fileDaCondividere],
                        title: 'Buonissimo Story',
                        text: 'Condividi il video o salvalo sul telefono!'
                    });
                    
                    // Avanza all'ultimo step solo dopo che l'utente ha interagito con il foglio iOS
                    appState.currentStep++;
                    renderStep();
                } else {
                    alert("Il tuo browser non supporta la condivisione diretta dei file. Prova a salvare tenendo premuto sul media.");
                }
            } catch (err) {
                console.error("Errore condivisione:", err);
                // Se l'utente annulla la condivisione, lo facciamo avanzare ugualmente per la demo
                appState.currentStep++;
                renderStep();
            }
        }

        function elaboraFotoLive(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.getElementById("canvas-storia");
                    const ctx = canvas.getContext("2d");
                    canvas.width = 1080; canvas.height = 1920;
                    ctx.fillStyle = "#111827"; ctx.fillRect(0, 0, canvas.width, canvas.height);
                    
                    const scala = Math.min(canvas.width / img.width, canvas.height / img.height);
                    const x = (canvas.width / 2) - (img.width * scala / 2);
                    const y = (canvas.height / 2) - (img.height * scala / 2);
                    ctx.drawImage(img, x, y, img.width * scala, img.height * scala);

                    const hiddenQR = document.createElement("div");
                    document.body.appendChild(hiddenQR);
                    new QRCode(hiddenQR, { text: `${urlServer}/cassa.html?codice=${codiceQR2Univoco}`, width: 180, height: 180 });
                    
                    setTimeout(() => {
                        ctx.drawImage(hiddenQR.querySelector('img'), 850, 60, 180, 180);
                        document.body.removeChild(hiddenQR);
                        appState.fotoElaborataUrl = canvas.toDataURL('image/jpeg', 0.9);
                        appState.currentStep = 1; 
                        renderStep();
                    }, 300);
                }
                img.src = e.target.result;
            }
            reader.readAsDataURL(file);
        }

        async function handleStepAction(stepId) {
            if (stepId === "welcome") {
                if (appState.selectedFormat === "video") {
                    const container = document.getElementById("wizard-step");
                    container.innerHTML = `
                        <div class="bg-white rounded-3xl p-6 shadow-xl text-center space-y-4">
                            <div class="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                            <h3 class="text-lg font-bold text-gray-800">Generazione Video con QR...</h3>
                            <p class="text-sm text-gray-400">FFmpeg sta assemblando il codice su tutti i fotogrammi. Attendi pochi istanti.</p>
                        </div>`;

                    try {
                        const response = await fetch(`${urlServer}/api/genera-video-tavolo`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ codice: codiceQR2Univoco, tavolo: numeroTavolo })
                        });
                        
                        appState.videoBlobReale = await response.blob();
                        appState.videoBlobUrl = URL.createObjectURL(appState.videoBlobReale);
                    } catch (err) {
                        console.error(err);
                        alert("Errore durante l'elaborazione del video.");
                        renderStep();
                        return;
                    }
                }
                appState.currentStep++;
                renderStep();
                return;
            }

            if (stepId === "preview_media") {
                // Sincronizza la sessione in cassa se l'utente ha scelto FOTO
                if (appState.selectedFormat === "foto") {
                    await fetch(`${urlServer}/api/inizia-sessione`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ codice: codiceQR2Univoco, tavolo: numeroTavolo, formato: "foto" })
                    });
                }
                
                // Lancia all'istante lo sharing di sistema dell'iPhone
                condividiFileNativo();
                return;
            }
            
            if (stepId === "finish") {
                alert("Grazie! Mostra lo schermo alla cassa.");
            }
        }

        document.addEventListener("DOMContentLoaded", renderStep);
    </script>
</body>
</html>
