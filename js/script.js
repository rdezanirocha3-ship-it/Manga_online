// ==========================================================================
// CONTROLE DO SLIDER (3 IMAGENS ATUAIS / TRANSIÇÃO DINÂMICA DE 3 SEGUNDOS)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const sliderContainer = document.querySelector('.slider-container');

    let currentSlideIndex = 0;
    let slideInterval;         
    const slideDuration = 3000; 

    if (slides.length > 0) {
        showSlide(currentSlideIndex);
        startAutoPlay();
    }

    function showSlide(index) {
        if (slides.length === 0) return;
        if (index >= slides.length) {
            currentSlideIndex = 0;
        } else if (index < 0) {
            currentSlideIndex = slides.length - 1;
        } else {
            currentSlideIndex = index;
        }
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        if (slides[currentSlideIndex]) slides[currentSlideIndex].classList.add('active');
        if (dots[currentSlideIndex]) dots[currentSlideIndex].classList.add('active');
    }

    function nextSlide() { showSlide(currentSlideIndex + 1); }
    function prevSlide() { showSlide(currentSlideIndex - 1); }
    function currentSlide(index) { showSlide(index); }
    window.currentSlide = currentSlide;

    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);

    function startAutoPlay() {
        if (slides.length > 0) {
            stopAutoPlay();
            slideInterval = setInterval(nextSlide, slideDuration);
        }
    }
    function stopAutoPlay() {
        if (slideInterval) clearInterval(slideInterval);
    }
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', stopAutoPlay);
        sliderContainer.addEventListener('mouseleave', startAutoPlay);
    }

    // ==========================================================================
    // SISTEMA DE COMPRAS REAL (COM LOCALSTORAGE E CHECKOUT WHATSAPP)
    // ==========================================================================

    const buyButtons = document.querySelectorAll('.btn-buy');
    const cartBadge = document.querySelector('.cart-count');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartTotalValue = document.getElementById('cart-total-value');
    const btnCheckout = document.getElementById('btn-checkout');

    let cart = JSON.parse(localStorage.getItem('mangas_cart')) || [];

    function updateCart() {
        localStorage.setItem('mangas_cart', JSON.stringify(cart));

        const totalItemsCount = cart.reduce((total, item) => total + item.quantity, 0);
        if (cartBadge) {
            cartBadge.textContent = totalItemsCount;
        }

        if (!cartItemsList) return;

        if (cart.length === 0) {
            cartItemsList.innerHTML = `<p style="text-align: center; color: #777; padding: 20px 0;">Seu carrinho está vazio.</p>`;
            if (cartTotalValue) cartTotalValue.textContent = "R$ 0,00";
            return;
        }

        let htmlContent = '';
        let finalPrice = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            finalPrice += itemTotal;

            htmlContent += `
                <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #eee; flex-wrap: wrap; gap: 10px;">
                    <div>
                        <strong class="cart-item-title" style="color: inherit;">${item.title}</strong>
                        <div style="color: #666; font-size: 0.9rem;">R$ ${item.price.toFixed(2).replace('.', ',')} cada</div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <button onclick="changeQuantity(${item.id}, -1)" style="background: #e0e0e0; border: none; padding: 2px 8px; border-radius: 3px; cursor: pointer; color: #333;">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="changeQuantity(${item.id}, 1)" style="background: #e0e0e0; border: none; padding: 2px 8px; border-radius: 3px; cursor: pointer; color: #333;">+</button>
                        
                        <span style="font-weight: bold; min-width: 80px; text-align: right;">R$ ${itemTotal.toFixed(2).replace('.', ',')}</span>
                        
                        <button onclick="removeFromCart(${item.id})" style="background: #ff4d4d; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer; font-size: 0.8rem;">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        cartItemsList.innerHTML = htmlContent;
        if (cartTotalValue) {
            cartTotalValue.textContent = `R$ ${finalPrice.toFixed(2).replace('.', ',')}`;
        }
    }

    buyButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.manga-card');
            const id = parseInt(card.getAttribute('data-id'));
            const title = card.getAttribute('data-title');
            const price = parseFloat(card.getAttribute('data-price'));

            const existingItem = cart.find(item => item.id === id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ id, title, price, quantity: 1 });
            }

            const originalText = button.textContent;
            button.textContent = 'Adicionado! ✓';
            button.style.backgroundColor = '#28a745';
            button.style.color = '#ffffff';

            setTimeout(() => {
                button.textContent = originalText;
                button.style.backgroundColor = '';
                button.style.color = '';
            }, 1200);

            updateCart();
        });
    });

    window.changeQuantity = function(id, value) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += value;
            if (item.quantity <= 0) {
                removeFromCart(id);
            } else {
                updateCart();
            }
        }
    };

    window.removeFromCart = function(id) {
        cart = cart.filter(item => item.id !== id);
        updateCart();
    };

    if (btnCheckout) {
        btnCheckout.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('O seu carrinho está vazio! Adicione mangás antes de finalizar.');
                return;
            }

            let message = `*Novo Pedido - Mangás Online*%0A%0A`;
            let finalPrice = 0;

            cart.forEach(item => {
                const totalItem = item.price * item.quantity;
                finalPrice += totalItem;
                message += `• ${item.quantity}x _${item.title}_ - R$ ${totalItem.toFixed(2).replace('.', ',')}%0A`;
            });

            message += `%0A*Valor Total: R$ ${finalPrice.toFixed(2).replace('.', ',')}*%0A`;
            message += `%0AGostaria de combinar a entrega e o pagamento!`;

            const phone = "5511999999999"; 
            const url = `https://wa.me/${phone}?text=${message}`;

            cart = [];
            updateCart();
            window.open(url, '_blank');
        });
    }

    updateCart();

    // ==========================================================================
    // SISTEMA DE CONTROLE CLARO E ESCURO (DARK MODE)
    // ==========================================================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn ? themeToggleBtn.querySelector('i') : null;

    const savedTheme = localStorage.getItem('theme') || 'light';

    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (themeIcon) {
            themeIcon.classList.replace('fa-moon', 'fa-sun');
        }
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');

            localStorage.setItem('theme', isDark ? 'dark' : 'light');

            if (themeIcon) {
                if (isDark) {
                    themeIcon.classList.replace('fa-moon', 'fa-sun');
                    themeToggleBtn.style.transform = 'scale(1.2) rotate(180deg)';
                } else {
                    themeIcon.classList.replace('fa-sun', 'fa-moon');
                    themeToggleBtn.style.transform = 'scale(1) rotate(0deg)';
                }
                setTimeout(() => themeToggleBtn.style.transform = '', 200);
            }
        });
    }

    // ==========================================================================
    // SISTEMA DE LEITURA DE TELA (TEXT-TO-SPEECH)
    // ==========================================================================
    const btnPlay = document.getElementById('btn-tts-play');
    const btnStop = document.getElementById('btn-tts-stop');
    const selectGender = document.getElementById('tts-voice-gender');

    let ttsUtterance = null;
    let isSpeaking = false;
    let isPaused = false;

    // Varre o catálogo e constrói o roteiro de voz de forma natural
    function getPageText() {
        let text = "Bem-vindo ao site Mangás Online! ";
        
        const slidesText = document.querySelectorAll('.slide-caption');
        if (slidesText.length > 0) {
            text += "Nossos destaques de hoje são: ";
            slidesText.forEach(slide => {
                text += slide.textContent + ". ";
            });
        }

        const cards = document.querySelectorAll('.manga-card');
        if (cards.length > 0) {
            text += " No nosso catálogo temos: ";
            cards.forEach((card, index) => {
                const title = card.getAttribute('data-title');
                const price = card.getAttribute('data-price');
                const author = card.querySelector('.author') ? card.querySelector('.author').textContent : '';
                text += `Mangá ${index + 1}: ${title}. Autor: ${author}. Valor de R$ ${price.replace('.', ',')}. `;
            });
        }
        
        return text;
    }

    // Carrega a base de vozes nativas do navegador
    window.speechSynthesis.getVoices();

    function speak() {
        if (isPaused) {
            window.speechSynthesis.resume();
            isPaused = false;
            isSpeaking = true;
            btnPlay.innerHTML = '<i class="fa-solid fa-pause"></i> Pausar';
            return;
        }

        window.speechSynthesis.cancel();

        const fullText = getPageText();
        ttsUtterance = new SpeechSynthesisUtterance(fullText);
        ttsUtterance.lang = 'pt-BR';
        ttsUtterance.rate = 1.1; 

        const voices = window.speechSynthesis.getVoices();
        const ptVoices = voices.filter(voice => voice.lang.includes('pt'));
        const genderPref = selectGender.value;
        let selectedVoice = null;

        if (genderPref === 'male') {
            selectedVoice = ptVoices.find(v => 
                v.name.toLowerCase().includes('daniel') || 
                v.name.toLowerCase().includes('antonio') || 
                v.name.toLowerCase().includes('ricardo') || 
                v.name.toLowerCase().includes('male')
            );
        } else {
            selectedVoice = ptVoices.find(v => 
                v.name.toLowerCase().includes('maria') || 
                v.name.toLowerCase().includes('luciana') || 
                v.name.toLowerCase().includes('francisca') || 
                v.name.toLowerCase().includes('heloisa') || 
                v.name.toLowerCase().includes('google') || 
                v.name.toLowerCase().includes('female')
            );
        }

        if (!selectedVoice && ptVoices.length > 0) {
            selectedVoice = ptVoices[0];
        }

        if (selectedVoice) {
            ttsUtterance.voice = selectedVoice;
        }

        ttsUtterance.onend = () => resetTTS();
        ttsUtterance.onerror = () => resetTTS();

        window.speechSynthesis.speak(ttsUtterance);
        isSpeaking = true;
        btnPlay.innerHTML = '<i class="fa-solid fa-pause"></i> Pausar';
        btnStop.removeAttribute('disabled');
    }

    function pause() {
        window.speechSynthesis.pause();
        isPaused = true;
        isSpeaking = false;
        btnPlay.innerHTML = '<i class="fa-solid fa-play"></i> Continuar';
    }

    function resetTTS() {
        window.speechSynthesis.cancel();
        isSpeaking = false;
        isPaused = false;
        btnPlay.innerHTML = '<i class="fa-solid fa-play"></i> Ler';
        btnStop.setAttribute('disabled', 'true');
    }

    if (btnPlay) {
        btnPlay.addEventListener('click', () => {
            if (isSpeaking) {
                pause();
            } else {
                speak();
            }
        });
    }

    if (btnStop) {
        btnStop.addEventListener('click', resetTTS);
    }

    if (selectGender) {
        selectGender.addEventListener('change', () => {
            if (isSpeaking || isPaused) {
                resetTTS();
                speak();
            }
        });
    }
});