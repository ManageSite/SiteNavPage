// 瀑布流背景类
class WaterfallBackground {
    constructor() {
        this.bgContainer = document.getElementById('waterfall-bg'); // 背景容器
        this.images = [
            // 图片地址数组（全部使用 Unsplash 稳定链接）
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
            "https://images.unsplash.com/photo-1510784722466-f2aa9c52fff6",
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
            "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1",
            "https://images.unsplash.com/photo-1511497584788-876760111969",
            "https://images.unsplash.com/photo-1505142468610-359e7d316be0",
            "https://images.unsplash.com/photo-1469474968028-56623f02e42e",
            "https://images.unsplash.com/photo-1441974231531-c6227db76b6e",
            "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05",
            "https://images.unsplash.com/photo-1426604966848-d7adac402bff",
            "https://images.unsplash.com/photo-1433086966358-54859d0ed716",
            "https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd",
            "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5",
            "https://images.unsplash.com/photo-1472214103451-9374bd1c798e",
            "https://images.unsplash.com/photo-1501854140801-50d01698950b",
            "https://images.unsplash.com/photo-1447752875204-b2f9798c641c",
            "https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8",
            "https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f",
            "https://images.unsplash.com/photo-1504198458649-3128b932f49e",
            "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07",
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
            "https://images.unsplash.com/photo-1500964757637-c85e8a162699",
            "https://images.unsplash.com/photo-1497436072909-60f360e1d4b0",
            "https://images.unsplash.com/photo-1519681393797-a1e276318e22",
            "https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d",
            "https://images.unsplash.com/photo-1470770841072-f0d2e8f5f5f5",
            "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1",
            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b",
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
            "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b",
            "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05"
        ];
        this.baseAnimationSpeed = 0.1; // 动画基础速度
        this.scrollPositions = new Map(); // 每列滚动位置
        this.columnCount = 5; // 列数
        this.baseColumnHeight = 0; // 基准列高
        this.init(); // 初始化背景
        this.setupControls(); // 初始化控制面板
        this.setupMinimizeButton(); // 初始化最小化按钮
        this.startAutoScroll(this.baseAnimationSpeed);

    }
    // 打乱图片数组顺序
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    // 初始化瀑布流背景
    init() {
        // 清除现有列
        this.bgContainer.innerHTML = '';
        
        // 创建列
        this.columns = [];
        for (let i = 0; i < this.columnCount; i++) {
            const column = document.createElement('div');
            column.className = 'waterfall-column';
            this.bgContainer.appendChild(column);
            this.columns.push(column);
        }
        
        // 初始化列内容
        this.columns.forEach((column, index) => {
            const shuffledImages = this.shuffleArray([...this.images]);
            const wrapper = document.createElement("div");
            const wrapper2 = document.createElement("div");
            
            wrapper.className = "column-wrapper";
            wrapper2.className = "column-wrapper";
            
            shuffledImages.forEach(imgSrc => {
                const img = document.createElement("img");
                img.src = imgSrc;
                img.loading = "lazy";
                img.alt = "瀑布流背景图片";

                // img.style.width = "100%";
                // img.style.borderRadius = "8px";
                // // img.style.opacity = "0.1";
                // img.style.marginBottom = "15px";

                wrapper.appendChild(img);
                
                const img2 = img.cloneNode(true);
                wrapper2.appendChild(img2);
            });
            
            column.appendChild(wrapper);
            column.appendChild(wrapper2);
            
            // 等待图片加载完成后计算高度
            setTimeout(() => {
                const wrapperHeight = wrapper.offsetHeight;
                
                // 初始化位置
                wrapper2.style.transform = `translateY(${wrapperHeight}px)`;
                
                // 存储初始位置
                this.scrollPositions.set(column, {
                    position: 0,
                    height: wrapperHeight
                });
                
                // 计算并存储基准高度
                if (this.baseColumnHeight === 0 && index === 0) {
                    this.baseColumnHeight = wrapperHeight;
                }
            }, 100);
        });                
    }
    // 自动滚动动画
    startAutoScroll(scroll_speed) {
        // 停止任何现有的动画循环
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
        
        // 保存当前速度供动画使用
        this.currentScrollSpeed = scroll_speed;
        
        const animate = () => {
            this.columns.forEach(column => {
                const positionData = this.scrollPositions.get(column);
                if (!positionData) return;
                
                const wrappers = column.children;
                const firstWrapper = wrappers[0];
                const secondWrapper = wrappers[1];
                const wrapperHeight = positionData.height;
                
                // 更新位置 - 支持双向滚动
                positionData.position += this.currentScrollSpeed;
                
                // 处理正向滚动溢出
                if (positionData.position >= wrapperHeight) {
                    positionData.position = positionData.position - wrapperHeight;
                }
                // 处理反向滚动溢出
                else if (positionData.position < 0) {
                    positionData.position = positionData.position + wrapperHeight;
                }
                
                // 应用移动
                firstWrapper.style.transform = `translateY(-${positionData.position}px)`;
                secondWrapper.style.transform = `translateY(${wrapperHeight - positionData.position}px)`;
            });
            
            this.animationFrameId = requestAnimationFrame(animate);
        };
        
        animate();
    }
    // 绑定控制面板事件
    setupControls() {
        const gapSlider = document.getElementById('image-gap');
        const opacitySlider = document.getElementById('image-opacity');
        const columnGapSlider = document.getElementById('column-gap');
        const columnCountSlider = document.getElementById('column-count');
        const bgRotateDegree = document.getElementById('bg-rotate');
        const bgFallSpeed = document.getElementById('bg-scroll');
        const blurSlider = document.getElementById('bg-blur');
        // 图片间距滑块
        gapSlider.addEventListener('input', () => {
            const value = gapSlider.value;
            const remValue = value / 10;
            document.documentElement.style.setProperty('--image-gap', `${remValue}rem`);
            document.getElementById('gap-value').textContent = `${remValue}rem`;
        });
        
        // 透明度滑块
        opacitySlider.addEventListener('input', () => {
            const value = opacitySlider.value;
            const opacityValue = (value / 100).toFixed(2);
            document.documentElement.style.setProperty('--image-opacity', opacityValue);
            document.getElementById('opacity-value').textContent = opacityValue;
        });
        
        // 列数滑块
        columnCountSlider.addEventListener('input', () => {
            const value = columnCountSlider.value;
            document.documentElement.style.setProperty('--column-count', value);
            document.getElementById('column-count-value').textContent = value;
            this.columnCount = parseInt(value);
            this.init();
        });
        
        // 列间距滑块
        columnGapSlider.addEventListener('input', () => {
            const value = columnGapSlider.value;
            const remValue = value / 10;
            document.documentElement.style.setProperty('--column-gap', `${remValue}rem`);
            document.getElementById('column-gap-value').textContent = `${remValue}rem`;
        });

        // 背景旋转角度
        bgRotateDegree.addEventListener('input', () => {
            const value = bgRotateDegree.value;
            document.documentElement.style.setProperty('--bg-rotate-degree', `${value}deg`);
            document.getElementById('bg-rotate-degree').textContent = `${value}deg`;
        });

        // 背景滚动速度
        bgFallSpeed.addEventListener('input', () => {
            const value = bgFallSpeed.value;
            const remValue = value/100;
            document.getElementById('bg-scroll-speed').textContent = remValue;
            this.startAutoScroll(remValue);
            // this.baseAnimationSpeed = remValue;
        });

        // 背景模糊度
        blurSlider.addEventListener('input', () => {
            const value = blurSlider.value;
            document.documentElement.style.setProperty('--bg-blur-value',`${value}px`);
            document.getElementById('bg-blur-value').textContent = `${value}px`;
        });
    }
    // 最小化按钮事件
    setupMinimizeButton() {
        const toggleBtn = document.getElementById('toggle-btn');
        const controls = document.querySelector('.controls');
        
        toggleBtn.addEventListener('click', () => {
            controls.classList.toggle('minimized');
            toggleBtn.textContent = controls.classList.contains('minimized') ? '+' : '−';
        });
    }
}

// 页面加载后初始化瀑布流背景
document.addEventListener("DOMContentLoaded", () => {
    const waterfall = new WaterfallBackground();
    
    // 初始显示列数
    document.getElementById('column-count-value').textContent = waterfall.columnCount;
});


