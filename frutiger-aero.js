function randint(min, max) { 
    return Math.floor(Math.random() * (max - min + 1) + min)
}

function lerp(s, e, t) {
    return (s + (t * (e - s)))
}

async function sleep(x) {
    await new Promise(r => setTimeout(r, x));
}

class Bubble {
    constructor(id) {
        this.id = id
        this.parent = document.getElementsByClassName("bg-animate")[0]
        this.isDead = false; 
        
        const bubbleEl = document.createElement("div");
        bubbleEl.className = "bubble";
        bubbleEl.dataset.id = id;
        this.parent.appendChild(bubbleEl);
        this.el = bubbleEl; 

        this.bindEvents();
    }

    // 鼠标触碰爆破
    bindEvents() {
        this.parent.addEventListener('mousemove', (e) => {
            if (this.isDead || !this.el) return;

            const rect = this.el.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const distance = Math.hypot(e.clientX - centerX, e.clientY - centerY);

            if (distance < rect.width / 2 + 5) {
                this.pop();
            }
        });
    }

    // 柔和爆破动画
    async pop() {
        if (this.isDead) return; 
        this.isDead = true;

        this.el.style.transition = "all 0.4s ease-out";
        this.el.style.transform = "scale(1.4)";
        this.el.style.opacity = "0";
        this.el.style.filter = "blur(5px)"; 

        await sleep(400); 

        if (this.el) {
            this.el.style.transition = "none";
            this.el.style.transform = "scale(0)"; 
            this.el.style.filter = "blur(0px)";
            this.isDead = false;
            this.loop(); 
        }
    }

    // 气泡运动生命周期
    async loop() {
        if (!this.el || !document.body.contains(this.el)) return;

        // 随机延迟出现，避免全屏瞬间塞满
        await sleep(randint(0, 6000)); 
        if (this.isDead) return;

        let x1 = randint(0, this.parent.clientWidth - 50)
        let y1 = randint(this.parent.clientHeight / 2, this.parent.clientHeight)
        let x2 = randint(x1 - 150, x1 + 150)
        let y2 = randint(-200, y1 - 300) 

        let steps = randint(100, 200) 
        let slep = randint(15, 35) 

        // 景深设置（近景大且清晰，远景小且模糊）
        let isFar = Math.random() > 0.5; 
        let maxSize = isFar ? randint(20, 50) : randint(60, 120); 
        
        let size = 0;
        this.x = x1
        this.y = y1

        // 瞬间移动到起点，隐身
        this.el.style.transition = "none";
        this.el.style.left = `${this.x}px`;
        this.el.style.top = `${this.y}px`;
        this.el.style.width = `0px`;
        this.el.style.height = `0px`;
        this.el.style.opacity = "0"; 

        if (isFar) {
            this.el.style.filter = "blur(2px)";
        } else {
            this.el.style.filter = "blur(0px)";
        }

        // 慢慢淡入
        await sleep(50); 
        this.el.style.transition = "opacity 1s ease"; 
        this.el.style.opacity = isFar ? "0.4" : "0.9";

        // 上浮循环
        for (let i = 0; i < steps; i++) {
            if (!this.el || this.isDead) return; 

            this.x = lerp(x1, x2, i / steps)
            this.y = lerp(y1, y2, i / steps)

            size = Math.sin(i / steps * Math.PI) * maxSize 
            
            await sleep(slep)
            
            this.el.style.left = `${this.x}px`
            this.el.style.top = `${this.y}px`
            this.el.style.width = `${size}px`
            this.el.style.height = `${size}px`
        }
        
        if (!this.isDead) {
            this.loop()
        }
    }
}

// 初始化生成 60 个气泡
for (let i = 0; i < 60; i++) { 
    let x = new Bubble(i);
    x.loop();
}