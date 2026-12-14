const TILE_RATIOS = [0.7, 0.9, 1.1];
const MIN_TILE_HEIGHT = 144;
const THUMBNAIL_WIDTHS = [160, 256, 384, 512, 768, 1024, 1440];
const FRAMES_PER_SECOND = 60;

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
            "https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8",
            "https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f",
            "https://images.unsplash.com/photo-1504198458649-3128b932f49e",
            "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07",
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
            "https://images.unsplash.com/photo-1500964757637-c85e8a162699",
            "https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d",
            "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1",
            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b",
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
            "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b"
        ];
        this.currentScrollSpeed = Number(document.getElementById('bg-scroll').value) / 100;
        this.motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.motionPaused = this.motionPreference.matches;
        this.columns = [];
        this.columnCount = Number(document.getElementById('column-count').value);
        this.rotation = Number(document.getElementById('bg-rotate').value);
        this.resizeObserver = new ResizeObserver(() => this.layoutColumns());
        this.setupControls();
        this.setupMinimizeButton();
        this.setupMotionButton();
        document.addEventListener('visibilitychange', () => this.updateAutoScroll());
        // 先渲染导航，再创建装饰背景。
        requestAnimationFrame(() => requestAnimationFrame(() => this.buildColumns()));
    }

    shuffleImages() {
        const images = [...this.images];
        for (let i = images.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [images[i], images[j]] = [images[j], images[i]];
        }
        return images;
    }

    buildColumns() {
        this.resizeObserver.disconnect();
        this.bgContainer.style.setProperty('--column-count', this.columnCount);
        this.imageOrder = this.shuffleImages();
        this.columns = Array.from({ length: this.columnCount }, () => {
            const element = document.createElement('div');
            element.className = 'waterfall-column';

            const track = document.createElement('div');
            track.className = 'column-track';
            const wrappers = Array.from({ length: 2 }, () => {
                const wrapper = document.createElement('div');
                wrapper.className = 'column-sequence';
                track.append(wrapper);
                return wrapper;
            });
            element.append(track);
            return { element, track, wrappers, position: 0, height: 0 };
        });
        this.bgContainer.replaceChildren(...this.columns.map(column => column.element));
        this.layoutColumns();
        for (const { element } of this.columns) {
            this.resizeObserver.observe(element);
        }
        this.updateAutoScroll();
    }

    updateCoverage() {
        const width = this.bgContainer.clientWidth;
        const height = this.bgContainer.clientHeight;
        if (!width || !height) return;

        const angle = this.rotation * Math.PI / 180;
        const cosine = Math.abs(Math.cos(angle));
        const sine = Math.abs(Math.sin(angle));
        const scale = cosine + sine * Math.max(height / width, width / height);
        this.bgContainer.style.setProperty('--bg-cover-scale', scale);
    }

    layoutColumns() {
        if (!this.columns.length) return;

        this.updateCoverage();
        // 格式参数按尺寸档位复用，避免拖动间距时产生一系列近似的请求。
        const pixelRatio = Math.min(window.devicePixelRatio, 2);
        const scale = Number(getComputedStyle(this.bgContainer).getPropertyValue('--bg-base-scale'));
        const measurements = this.columns.map(({ element }) => ({
            width: element.clientWidth,
            height: element.clientHeight,
            gap: parseFloat(getComputedStyle(element).rowGap)
        }));

        this.columns.forEach((column, index) => {
            const { width, height, gap } = measurements[index];
            if (!width || !height) return;

            const displayWidth = width * scale * pixelRatio;
            const thumbnail = THUMBNAIL_WIDTHS.find(size => size >= displayWidth) ?? THUMBNAIL_WIDTHS.at(-1);
            const tileHeights = [];
            let cycleHeight = 0;
            while (cycleHeight < height + MIN_TILE_HEIGHT) {
                const ratio = TILE_RATIOS[(index + tileHeights.length) % TILE_RATIOS.length];
                const tileHeight = Math.max(MIN_TILE_HEIGHT, Math.round(width * ratio));
                tileHeights.push(tileHeight);
                cycleHeight += tileHeight + gap;
            }

            for (const wrapper of column.wrappers) {
                while (wrapper.childElementCount > tileHeights.length) {
                    wrapper.lastElementChild.remove();
                }
                tileHeights.forEach((tileHeight, tileIndex) => {
                    let image = wrapper.children[tileIndex];
                    if (!image) {
                        image = document.createElement('img');
                        image.alt = '';
                        image.loading = 'lazy';
                        image.decoding = 'async';
                        image.fetchPriority = 'low';
                        image.addEventListener('error', () => image.classList.add('unavailable'));
                        image.addEventListener('load', () => image.classList.remove('unavailable'));
                        wrapper.append(image);
                    }
                    const imageIndex = (tileIndex * this.columnCount + index) % this.imageOrder.length;
                    const url = `${this.imageOrder[imageIndex]}?auto=format&fit=max&w=${thumbnail}&q=65`;
                    image.style.height = `${tileHeight}px`;
                    if (image.src !== url) image.src = url;
                });
            }

            column.height = cycleHeight;
            column.position %= cycleHeight;
            column.track.style.transform = `translateY(${-column.position}px)`;
        });
    }

    updateAutoScroll() {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
        const scrolling = !this.motionPaused && this.currentScrollSpeed !== 0
            && !document.hidden && this.columns.length > 0;
        this.bgContainer.classList.toggle('is-scrolling', scrolling);
        if (!scrolling) return;

        let previousTime;
        const animate = (time) => {
            if (previousTime !== undefined) {
                const elapsedSeconds = Math.min(time - previousTime, 100) / 1000;
                const distance = this.currentScrollSpeed * FRAMES_PER_SECOND * elapsedSeconds;
                for (const column of this.columns) {
                    if (!column.height) continue;
                    const position = (column.position + distance) % column.height;
                    column.position = position < 0 ? position + column.height : position;
                    column.track.style.transform = `translateY(${-column.position}px)`;
                }
            }
            previousTime = time;
            this.animationFrameId = requestAnimationFrame(animate);
        };
        this.animationFrameId = requestAnimationFrame(animate);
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
            this.layoutColumns();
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
            document.getElementById('column-count-value').textContent = columnCountSlider.value;
        });
        columnCountSlider.addEventListener('change', () => {
            const count = Number(columnCountSlider.value);
            if (this.columnCount === count) return;
            this.columnCount = count;
            if (this.columns.length) this.buildColumns();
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
            this.rotation = Number(bgRotateDegree.value);
            const degrees = `${this.rotation}deg`;
            document.documentElement.style.setProperty('--bg-rotate-degree', degrees);
            document.getElementById('bg-rotate-degree').textContent = degrees;
            this.updateCoverage();
        });

        // 背景滚动速度
        bgFallSpeed.addEventListener('input', () => {
            this.currentScrollSpeed = Number(bgFallSpeed.value) / 100;
            document.getElementById('bg-scroll-speed').textContent = this.currentScrollSpeed.toFixed(2);
            this.updateAutoScroll();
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
        const controls = document.getElementById('controls');
        const content = document.getElementById('control-content');
        
        toggleBtn.addEventListener('click', () => {
            const expanded = content.hidden;
            content.hidden = !expanded;
            controls.classList.toggle('minimized', !expanded);
            toggleBtn.setAttribute('aria-expanded', String(expanded));
            toggleBtn.textContent = expanded ? '−' : '+';
        });
    }

    setupMotionButton() {
        const button = document.getElementById('toggle-motion');
        const setPaused = (paused) => {
            this.motionPaused = paused;
            button.textContent = paused ? '播放背景动画' : '暂停背景动画';
            this.updateAutoScroll();
        };

        button.addEventListener('click', () => setPaused(!this.motionPaused));
        this.motionPreference.addEventListener('change', (event) => setPaused(event.matches));
        setPaused(this.motionPaused);
    }
}

// 页面加载后初始化瀑布流背景
document.addEventListener('DOMContentLoaded', () => new WaterfallBackground());
