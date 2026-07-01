
import { mapClasses, previews } from "./data.js";

document.addEventListener("DOMContentLoaded", function() {
    const container = document.querySelector(".container");
    const previewBg = document.querySelector(".preview-bg img");
    const items = document.querySelectorAll(".item");
    let activePreview = null;
    let isMouseOverItem = false;
    let autoSlideTimer = null;
    let currentIndex = 0;
    const totalItems = items.length;

    // Создаем элементы превью
    previews.forEach((preview, index) => {
        const previewElement = document.createElement("div");
        previewElement.className = `preview ${mapClasses[index]} preview-${index + 1}`;
        previewElement.innerHTML = `
            <div class="preview-img"><img src="${preview.img}" alt="${preview.title}"/></div>
            <div class="preview-title"><h1>${preview.title}</h1></div>
            <div class="preview-tags"><p>${preview.tags}</p></div>
            <div class="preview-description"><p>${preview.description}</p></div>
        `;
        container.appendChild(previewElement);
        
        // Начальное состояние (скрыто)
        gsap.set(previewElement, { opacity: 0 });
        gsap.set(previewElement.querySelector(".preview-img"), {
            clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)"
        });
        
        // Скрываем текстовые элементы с разными смещениями в зависимости от варианта
        const variant = mapClasses[index];
        const offsets = getVariantOffsets(variant);
        
        gsap.set(previewElement.querySelector(".preview-title"), offsets.title);
        gsap.set(previewElement.querySelector(".preview-tags"), offsets.tags);
        gsap.set(previewElement.querySelector(".preview-description"), offsets.description);
    });

    function getVariantOffsets(variant) {
        const offsets = {
            "variant-1": {
                title: { x: 75, opacity: 0 },
                tags: { y: -75, opacity: 0 },
                description: { x: -75, opacity: 0 }
            },
            "variant-2": {
                title: { x: -75, opacity: 0 },
                tags: { y: -75, opacity: 0 },
                description: { x: 75, opacity: 0 }
            },
            "variant-3": {
                title: { x: 75, opacity: 0 },
                tags: { y: 75, opacity: 0 },
                description: { x: 75, opacity: 0 }
            }
        };
        return offsets[variant] || offsets["variant-1"];
    }

    function changeBackground(imgSrc) {
        const newImg = document.createElement("img");
        newImg.src = imgSrc;
        newImg.style.position = "absolute";
        newImg.style.top = "0";
        newImg.style.left = "0";
        newImg.style.width = "100%";
        newImg.style.height = "100%";
        newImg.style.objectFit = "cover";
        newImg.style.opacity = "0";

        previewBg.parentElement.appendChild(newImg);
        gsap.to(newImg, { opacity: 0.9, duration: 0.5 });

        if (previewBg.parentElement.children.length > 1) {
            const oldImg = previewBg.parentElement.children[0];
            gsap.to(oldImg, {
                opacity: 0,
                duration: 0.3,
                onComplete: () => {
                    if (oldImg !== previewBg) {
                        oldImg.remove();
                    }
                }
            });
        }
    }

    function resetPreview(previewElement) {
        if (!previewElement) return;
        
        const variant = previewElement.className.split(" ")
            .find(className => className.startsWith("variant-"));
        const offsets = getVariantOffsets(variant);
        
        // Сбрасываем позиции текстовых элементов
        Object.entries(offsets).forEach(([elementClass, transform]) => {
            const element = previewElement.querySelector(`.preview-${elementClass}`);
            if (element) {
                gsap.to(element, {
                    x: transform.x || 0,
                    y: transform.y || 0,
                    opacity: 0,
                    duration: 0.5
                });
            }
        });
        
        // Сбрасываем clip-path изображения
        const img = previewElement.querySelector(".preview-img");
        gsap.to(img, {
            clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
            duration: 0.75,
            ease: "power3.out"
        });
    }

    function showPreview(index) {
        // Если мышь над элементом, не переключаем автоматически
        if (isMouseOverItem) return;
        
        const newPreview = document.querySelector(`.preview-${index + 1}`);
        if (!newPreview) return;

        // Меняем фон
        const imgSrc = `./image/${index + 1}.jpg`;
        changeBackground(imgSrc);

        // Если уже есть активное превью, сбрасываем его
        if (activePreview && activePreview !== newPreview) {
            resetPreview(activePreview);
            gsap.to(activePreview, { opacity: 0, duration: 0.2 });
        }

        // Показываем новое превью
        activePreview = newPreview;
        gsap.to(activePreview, { opacity: 1, duration: 0.3 });

        // Анимируем текстовые элементы
        const variant = activePreview.className.split(" ")
            .find(className => className.startsWith("variant-"));
        const offsets = getVariantOffsets(variant);
        
        Object.entries(offsets).forEach(([elementClass, transform]) => {
            const element = activePreview.querySelector(`.preview-${elementClass}`);
            if (element) {
                gsap.to(element, {
                    x: 0,
                    y: 0,
                    opacity: 1,
                    duration: 0.6,
                    ease: "power3.out"
                });
            }
        });

        // Анимируем изображение превью
        const previewImg = activePreview.querySelector(".preview-img");
        gsap.to(previewImg, {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
            duration: 1,
            ease: "power3.out"
        });
    }

    function nextSlide() {
        currentIndex = (currentIndex + 1) % totalItems;
        showPreview(currentIndex);
    }

    function startAutoSlide() {
        // Останавливаем предыдущий таймер, если он был
        if (autoSlideTimer) {
            clearInterval(autoSlideTimer);
        }
        // Запускаем новый таймер (каждые 3 секунды)
        autoSlideTimer = setInterval(nextSlide, 3000);
    }

    function stopAutoSlide() {
        if (autoSlideTimer) {
            clearInterval(autoSlideTimer);
            autoSlideTimer = null;
        }
    }

    // Обработчики для элементов списка
    items.forEach((item, index) => {
        item.addEventListener("mouseenter", () => {
            isMouseOverItem = true;
            // Останавливаем авто-переключение при наведении
            stopAutoSlide();
            
            // Показываем превью при наведении
            showPreview(index);
            currentIndex = index;
        });

        item.addEventListener("mouseleave", () => {
            isMouseOverItem = false;
            
            setTimeout(() => {
                if (!isMouseOverItem && activePreview) {
                    // Сбрасываем превью
                    resetPreview(activePreview);
                    gsap.to(activePreview, { 
                        opacity: 0, 
                        duration: 0.3,
                        onComplete: () => {
                            activePreview = null;
                        }
                    });
                    
                    // Возвращаем фон по умолчанию
                    changeBackground("./image/1.jpg");
                    
                    // Запускаем авто-переключение с текущего индекса
                    startAutoSlide();
                }
            }, 100);
        });
    });

    // Устанавливаем начальный фон
    changeBackground("./image/1.jpg");
    
    // Запускаем авто-переключение через 1 секунду после загрузки
    setTimeout(() => {
        showPreview(0);
        startAutoSlide();
    }, 1000);
});