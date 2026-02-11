$(document).ready(function() {
    const userInput = $('#user-input');
    const sendBtn = $('#send-btn');
    const chatBox = $('#chat-box');
    const imageUploadInput = $('#image-upload');
    const clearPagesBtn = $('#clear-pages');
    const pagesList = $('#pages-list');
    const styleButtons = $('.style-button');
    const modeButtons = $('.mode-btn');
    const modeViews = $('.mode-view');
    const canvasContainer = $('#canvas-container');
    const actionButtons = $('#action-buttons');
    const monthColorPicker = $('#month-color-picker');
    const dayColorPicker = $('#day-color-picker');

    const downloadBtn = $('#download-btn');
    const downloadOptions = $('#download-options');
    const downloadPdfBtn = $('#download-pdf-btn');
    const downloadPngBtn = $('#download-png-btn');
    const downloadJpgBtn = $('#download-jpg-btn');

    let almanacPages = [];
    let currentMode = 'gallery';

    function switchMode(mode) {
        currentMode = mode;
        modeViews.hide();
        
        const targetViewId = (mode === 'collage') ? '#collage-mode-view' : (mode === 'calendar' ? '#calendar-view' : '#gallery-view');
        $(targetViewId).show();

        modeButtons.removeClass('active');
        $(`.mode-btn[data-mode="${mode}"]`).addClass('active');

        if (mode === 'calendar' || mode === 'collage') {
            $('#pages-list-container').show();
            $('#image-management-panel').show();
        } else {
            $('#pages-list-container').hide();
            $('#image-management-panel').hide();
        }
        
        // Muestra/oculta los controles de personalización del calendario
        $('#personalization-options').toggle(mode === 'calendar');

        switch (mode) {
            case 'gallery':
                loadGalleryView();
                break;
            case 'calendar':
                generateCalendarView();
                break;
            case 'collage':
                generateCollageModeView();
                break;
        }
    }

    function loadGalleryView() {
        const galleryGrid = $('#gallery-grid');
        galleryGrid.empty();

        if (almanacPages.length === 0) {
            galleryGrid.html('<div style="display:flex; justify-content:center; align-items:center; height:100%; color:var(--text-color); opacity:0.7;">Sube imágenes para ver la galería.</div>');
            return;
        }

        $.each(almanacPages, function(index, pageUrl) {
            galleryGrid.append(`<div class="gallery-item" style="background-image: url(${pageUrl});"></div>`);
        });
    }

    function generateCalendarView() {
        const calendarGrid = $('#calendar-annual-grid');
        calendarGrid.empty();
        
        const now = new Date();
        const year = now.getFullYear();
        const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

        for (let month = 0; month < 12; month++) {
            const monthContainer = $(`<div class="month-container drop-zone" data-month="${month}"></div>`);
            monthContainer.append(`<div class="month-header">${monthNames[month]}</div>`);
            
            const monthGrid = $(`<div class="calendar-grid-month"></div>`);
            dayNames.forEach(day => {
                monthGrid.append(`<div class="day-name">${day}</div>`);
            });

            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            
            for (let i = 0; i < firstDay; i++) {
                monthGrid.append(`<div class="day"></div>`);
            }

            for (let day = 1; day <= daysInMonth; day++) {
                const dayDiv = $(`<div class="day"><span class="day-number">${day}</span></div>`);
                monthGrid.append(dayDiv);
            }
            monthContainer.append(monthGrid);
            calendarGrid.append(monthContainer);
        }
        
        updateCalendarColors();
        enableDragAndDrop();
    }
    
    function generateCollageModeView() {
        const collageGrid = $('#collage-mode-view');
        collageGrid.empty();
        
        if (almanacPages.length === 0) {
            collageGrid.html('<div style="display:flex; justify-content:center; align-items:center; height:100%; color:var(--text-color); opacity:0.7;">Sube imágenes para crear tu collage.</div>');
            return;
        }

        almanacPages.forEach((imgUrl, idx) => {
            const left = Math.random() * 60 + 10;
            const top = Math.random() * 60 + 10;
            const width = Math.random() * 120 + 80;
            const imgDiv = $(`
                <div class="collage-img-container" style="position:absolute; left:${left}%; top:${top}%; width:${width}px; transform:rotate(0deg);">
                    <img src="${imgUrl}" class="collage-img" style="width:100%; border-radius:10px; box-shadow:0 2px 8px rgba(0,0,0,0.2);">
                    <button class="add-note-btn" title="Agregar nota">📝</button>
                    <div class="rotate-control" title="Girar">⟳</div>
                </div>
            `);
            collageGrid.append(imgDiv);
        });

        collageGrid.find('.collage-img-container').each(function() {
            $(this).draggable({ containment: '#collage-mode-view', stack: '.collage-img-container' });
            $(this).resizable({
                containment: '#collage-mode-view',
                minWidth: 60,
                minHeight: 60,
                handles: 'all',
                alsoResize: $(this).find('img')
            });
        });

        collageGrid.find('.rotate-control').each(function() {
            let rotating = false;
            let startAngle = 0;
            let startX = 0;
            let startY = 0;
            let container = $(this).closest('.collage-img-container');
            $(this).on('mousedown', function(e) {
                e.preventDefault();
                rotating = true;
                const rect = container[0].getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                startX = e.clientX - centerX;
                startY = e.clientY - centerY;
                const style = container[0].style.transform;
                const match = style.match(/rotate\((-?\d+(?:\.\d+)?)?deg\)/);
                startAngle = match ? parseFloat(match[1]) : 0;
                $(document).on('mousemove.rotate', function(ev) {
                    if (!rotating) return;
                    const dx = ev.clientX - centerX;
                    const dy = ev.clientY - centerY;
                    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
                    container.css('transform', `rotate(${angle}deg)`);
                });
                $(document).on('mouseup.rotate', function() {
                    rotating = false;
                    $(document).off('.rotate');
                });
            });
        });
    }

    function addMessage(text, isUser) {
        const messageClass = isUser ? 'user-message' : 'bot-message';
        const messageElement = $(`<div class="chat-message ${messageClass}">${text}</div>`);
        chatBox.append(messageElement);
        chatBox.scrollTop(chatBox[0].scrollHeight);
    }

    function handleUserInput() {
        const userText = userInput.val().trim();
        if (userText === '') return;
        addMessage(userText, true);
        userInput.val('');
        
        let botResponse = 'No estoy seguro de cómo ayudarte con eso. Mi función principal es guiarte con este almanaque.';
        const lowerCaseText = userText.toLowerCase();

        if (lowerCaseText.includes('hola') || lowerCaseText.includes('saludos')) {
            botResponse = '¡Saludos, Explorador! Estoy aquí para ayudarte a crear tu almanaque personalizado. Para empezar, sube algunas imágenes. Después, puedes elegir entre el modo **Galería**, **Calendario** o **Modo Libre**.';
        } else if (lowerCaseText.includes('como lo hago') || lowerCaseText.includes('que debo hacer') || lowerCaseText.includes('no se por donde empezar')) {
            botResponse = 'Es muy sencillo. Primero, utiliza el botón "Sube tus imágenes" para agregar fotos. Luego, selecciona uno de los modos (Galería, Calendario o Libre) para organizar tus imágenes. Si eliges Calendario o Modo Libre, puedes arrastrar las imágenes de la lista de la derecha hacia el recuadro principal.';
        } else if (lowerCaseText.includes('quién eres')) {
            botResponse = 'Soy un asistente de IA, diseñado para ayudarte a crear y personalizar tu almanaque digital. ¡Pregúntame sobre cualquier función!';
        } else if (lowerCaseText.includes('de qué trata')) {
            botResponse = 'Este almanaque te permite subir tus propias imágenes y organizarlas de manera creativa. Puedes hacer un calendario, una galería, o un collage en el modo libre.';
        } else if (lowerCaseText.includes('gracias')) {
            botResponse = 'De nada. Es un placer ayudarte.';
        } else if (lowerCaseText.includes('calendario')) {
            botResponse = 'En el modo Calendario, puedes arrastrar tus imágenes a los meses para usarlas como fondo. También puedes personalizar los colores de los días y meses.';
        } else if (lowerCaseText.includes('modo libre') || lowerCaseText.includes('modo libre no funciona')) {
            botResponse = 'El Modo Libre es un lienzo en blanco. Arrastra una imagen de la lista a la cuadrícula y luego haz clic en ella para moverla y redimensionarla libremente. ¡Crea tu propio collage!';
        } else if (lowerCaseText.includes('limpiar')) {
            botResponse = 'Para limpiar todo, simplemente haz clic en el botón "Limpiar todo". Esto eliminará todas las imágenes subidas y reiniciará la aplicación.';
        }

        setTimeout(() => {
            addMessage(botResponse, false);
        }, 1200);
    }
    
    // ⭐ Función de descarga mejorada para ambos modos ⭐
    async function captureAndDownload(format) {
        if (almanacPages.length === 0) {
            alert('No hay contenido para descargar. Sube al menos una imagen.');
            return;
        }

        let targetElement = null;
        let fileName = '';
        let originalStyles = {};
        
        const calendarView = document.getElementById('calendar-view');
        const collageView = document.getElementById('collage-mode-view');

        // Oculta los controles antes de la captura
        $('#personalization-options').hide();
        $('.add-note-btn, .rotate-control, .postit-note').hide();
        
        await new Promise(r => setTimeout(r, 100));

        if (currentMode === 'calendar') {
            targetElement = calendarView;
            fileName = 'Almanaque-Calendario';
            
            // Guarda y cambia estilos temporales
            originalStyles = {
                height: targetElement.style.height,
                overflowY: targetElement.style.overflowY,
            };
            targetElement.style.height = 'auto';
            targetElement.style.overflowY = 'visible';

        } else if (currentMode === 'collage') {
            targetElement = collageView;
            fileName = 'Almanaque-Collage';
            
            // Guarda y cambia estilos temporales del contenedor .mode-view para evitar el borde
            const modeViewContainer = $(targetElement).closest('.mode-view')[0];
            originalStyles = {
                border: modeViewContainer.style.border,
                padding: modeViewContainer.style.padding
            };
            modeViewContainer.style.border = 'none';
            modeViewContainer.style.padding = '0';
        } else {
            alert('Por favor, selecciona el modo Calendario o Collage para descargar el lienzo.');
            return;
        }
        
        // Espera a que los cambios de estilo se apliquen
        await new Promise(r => setTimeout(r, 100));

        const canvas = await html2canvas(targetElement, {
            scale: 2,
            logging: true,
            useCORS: true,
            allowTaint: true,
        });

        // Restaura los estilos originales inmediatamente después de la captura
        if (currentMode === 'calendar') {
            targetElement.style.height = originalStyles.height;
            targetElement.style.overflowY = originalStyles.overflowY;
        } else if (currentMode === 'collage') {
            const modeViewContainer = $(targetElement).closest('.mode-view')[0];
            modeViewContainer.style.border = originalStyles.border;
            modeViewContainer.style.padding = originalStyles.padding;
        }
        
        // Vuelve a mostrar los elementos
        $('#personalization-options').show();
        $('.add-note-btn, .rotate-control, .postit-note').show();

        // Lógica de descarga según el formato
        if (format === 'pdf') {
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgWidth = pdf.internal.pageSize.getWidth();
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            const imgData = canvas.toDataURL('image/jpeg', 1.0);
            pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
            pdf.save(`${fileName}.pdf`);

        } else if (format === 'png') {
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = `${fileName}.png`;
            link.click();

        } else if (format === 'jpg') {
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/jpeg', 0.9);
            link.download = `${fileName}.jpg`;
            link.click();
        }
    }

    function updatePagesList() {
        pagesList.html('');
        if (almanacPages.length > 0) {
            almanacPages.forEach((page, index) => {
                const pageItem = $(`
                    <div class="page-item" data-index="${index}" draggable="true">
                        <img src="${page}" alt="Miniatura de la página ${index + 1}">
                        <span>Página ${index + 1}</span>
                        <button class="delete-page-btn" data-index="${index}">X</button>
                    </div>
                `);
                pagesList.append(pageItem);
            });
            $('#pages-list-container').show();
            canvasContainer.show();
            actionButtons.show();
        } else {
            $('#pages-list-container').hide();
            canvasContainer.hide();
            actionButtons.hide();
        }
        enableDragAndDrop();
    }

    function updateCalendarColors() {
        const monthColor = monthColorPicker.val();
        const dayColor = dayColorPicker.val();
        $('.month-header').css('color', monthColor);
        $('.day-number').css('color', dayColor);
    }

    function enableDragAndDrop() {
        $('.page-item').draggable({
            revert: 'invalid',
            helper: 'clone',
            cursor: 'move',
            containment: 'body',
            zIndex: 1000,
            appendTo: 'body'
        });

        $('.drop-zone').droppable({
            accept: '.page-item',
            drop: function(event, ui) {
                const imgUrl = ui.draggable.find('img').attr('src');
                const dropZone = $(this);
                
                if (dropZone.attr('id') === 'collage-mode-view') {
                    const newImg = $(`<div class="collage-img-container" style="position:absolute; left:${event.pageX - dropZone.offset().left - 50}px; top:${event.pageY - dropZone.offset().top - 50}px; width:100px; transform:rotate(0deg);">
                        <img src="${imgUrl}" class="collage-img" style="width:100%; border-radius:10px; box-shadow:0 2px 8px rgba(0,0,0,0.2);">
                        <button class="add-note-btn" title="Agregar nota">📝</button>
                        <div class="rotate-control" title="Girar">⟳</div>
                    </div>`);
                    dropZone.append(newImg);
                    newImg.draggable({ containment: "parent", stack: ".collage-img-container" });
                    newImg.resizable({
                        containment: "parent",
                        minWidth: 60,
                        minHeight: 60,
                        handles: 'all',
                        alsoResize: newImg.find('img')
                    });
                } else if (dropZone.hasClass('month-container')) {
                    dropZone.css('background-image', `url(${imgUrl})`);
                    dropZone.css('background-size', 'cover');
                    dropZone.css('background-position', 'center');
                }
            }
        });
    }

    // Eventos
    sendBtn.on('click', handleUserInput);
    userInput.on('keydown', function(e) {
        if (e.key === 'Enter') {
            handleUserInput();
        }
    });

    imageUploadInput.on('change', function(event) {
        const files = event.target.files;
        for (const file of files) {
            const reader = new FileReader();
            reader.onload = function(e) {
                almanacPages.push(e.target.result);
                updatePagesList();
                switchMode(currentMode);
            };
            reader.readAsDataURL(file);
        }
    });

    pagesList.on('click', '.delete-page-btn', function() {
        const indexToDelete = $(this).data('index');
        almanacPages.splice(indexToDelete, 1);
        updatePagesList();
        switchMode(currentMode);
    });

    clearPagesBtn.on('click', function() {
        almanacPages = [];
        updatePagesList();
        imageUploadInput.val('');
        switchMode('gallery');
    });

    downloadBtn.on('click', function() {
        downloadOptions.toggleClass('show');
    });

    downloadPdfBtn.on('click', () => captureAndDownload('pdf'));
    downloadPngBtn.on('click', () => captureAndDownload('png'));
    downloadJpgBtn.on('click', () => captureAndDownload('jpg'));

    $(document).on('click', function(event) {
        if (!$(event.target).closest('#action-buttons').length) {
            downloadOptions.removeClass('show');
        }
    });

    styleButtons.on('click', function() {
        const style = $(this).data('style');
        $('body').removeClass('dark-galaxy vibrant-sunset pastel-pink pastel-yellow').addClass(style);
    });

    modeButtons.on('click', function() {
        const mode = $(this).data('mode');
        switchMode(mode);
    });

    $(document).on('click', '.add-note-btn', function() {
        const container = $(this).closest('.collage-img-container');
        if (container.find('.postit-note').length > 0) return;
        const note = $(`
            <div class="postit-note" contenteditable="true" style="position:absolute; top:10px; left:10px; min-width:60px; min-height:40px; background:#fffbe7; color:#333; border-radius:8px; box-shadow:0 2px 6px rgba(0,0,0,0.15); padding:8px; font-size:1rem; z-index:2; outline:none; cursor:move;">
                Escribe aquí...
                <span class="close-note" style="position:absolute; top:2px; right:6px; cursor:pointer; color:#c00; font-weight:bold;">×</span>
            </div>
        `);
        container.append(note);
        note.draggable({ containment: 'parent' });
    });

    $(document).on('click', '.close-note', function(e) {
        e.stopPropagation();
        $(this).closest('.postit-note').remove();
    });

    monthColorPicker.on('input', updateCalendarColors);
    dayColorPicker.on('input', updateCalendarColors);

    switchMode('gallery');
    updatePagesList();
});