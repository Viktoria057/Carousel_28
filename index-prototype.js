/**
 * @description Карусель зі слайдами, паузою, клавішами та свайпом (версія на прототипах)
 */

function Carousel(settings = {}) {
  const defaults = {
    containerId: '#carousel',
    slidesContainerId: '#slides-container',
    slideSelector: '.slide',
    interval: 2000,
    isPlaying: true,
    swipeThreshold: 100,
  };

  this.settings = Object.assign({}, defaults, settings)

  this.container = document.querySelector(this.settings.containerId)
  this.slidesContainer = this.container.querySelector(this.settings.slidesContainerId)
  this.slides = this.container.querySelectorAll(this.settings.slideSelector)

  this.currentSlide = 0
  this.SLIDES_COUNT = this.slides.length
  this.TIMER_INTERVAL = this.settings.interval
  this.SWIPE_THRESHOLD = this.settings.swipeThreshold
  this.isPlaying = this.settings.isPlaying
  this.timerId = null


  this.pauseBtn = null
  this.prevBtn = null
  this.nextBtn = null
  this.indicatorContainer = null
  this.indicators = null
}


Carousel.prototype.initControls = function() {
  const controlsContainer = document.createElement('div')
  controlsContainer.setAttribute('id', 'controls-container')

  controlsContainer.innerHTML = `
    <div class="controls" id="pause-btn">Pause</div>
    <div class="controls" id="previous-btn">Previous</div>
    <div class="controls" id="next-btn">Next</div>
  `;

  this.container.append(controlsContainer)

  this.pauseBtn = controlsContainer.querySelector('#pause-btn')
  this.prevBtn = controlsContainer.querySelector('#previous-btn')
  this.nextBtn = controlsContainer.querySelector('#next-btn')
};


Carousel.prototype.initIndicators = function() {
  const indicatorsContainer = document.createElement('div')
  indicatorsContainer.setAttribute('id', 'indicators-container')
  indicatorsContainer.classList.add('indicators')

  for (let i = 0; i < this.SLIDES_COUNT; i++) {
    const span = document.createElement('span')
    span.classList.add('indicator');
    if (i === 0) span.classList.add('active')
    span.dataset.slideTo = i;
    indicatorsContainer.append(span)
  }

  this.container.append(indicatorsContainer)
  this.indicatorContainer = indicatorsContainer
  this.indicators = indicatorsContainer.querySelectorAll('.indicator')
}


Carousel.prototype._tick = function() {
  this.timerId = setInterval(this._gotoNext.bind(this), this.TIMER_INTERVAL)
};

Carousel.prototype._gotoNth = function(n) {
  this.slides[this.currentSlide].classList.remove('active');
  if (this.indicators) this.indicators[this.currentSlide].classList.remove('active')

  this.currentSlide = (n + this.SLIDES_COUNT) % this.SLIDES_COUNT

  this.slides[this.currentSlide].classList.add('active');
  if (this.indicators) this.indicators[this.currentSlide].classList.add('active')
};

Carousel.prototype._gotoPrev = function() {
  this._gotoNth(this.currentSlide - 1)
};

Carousel.prototype._gotoNext = function() {
  this._gotoNth(this.currentSlide + 1)
};

Carousel.prototype._pause = function() {
  if (!this.isPlaying) return
  clearInterval(this.timerId)
  this.isPlaying = false
  this.pauseBtn.innerHTML = 'Play'
};

Carousel.prototype._play = function() {
  if (this.isPlaying) return
  this.isPlaying = true
  this.pauseBtn.innerHTML = 'Pause'
  this._tick()
}

Carousel.prototype._togglePlay = function() {
  this.isPlaying ? this._pause() : this._play()
}

Carousel.prototype._keydownHandler = function(e) {
  if (e.code === 'ArrowLeft') this._gotoPrev()
  if (e.code === 'ArrowRight') this._gotoNext()
  if (e.code === 'Space') {
    e.preventDefault()
    this._togglePlay()
  }
}

Carousel.prototype._indicatorHandler = function(e) {
  const { target } = e
  if (target && target.classList.contains('indicator')) {
    this._pause()
    this._gotoNth(+target.dataset.slideTo)
  }
}


Carousel.prototype._initListeners = function() {
  this.pauseBtn.addEventListener('click', this._togglePlay.bind(this))
  this.prevBtn.addEventListener('click', () => {
    this._gotoPrev()
    this._pause()
  });
  this.nextBtn.addEventListener('click', () => {
    this._gotoNext()
    this._pause()
  });

  if (this.indicatorContainer) {
    this.indicatorContainer.addEventListener('click', this._indicatorHandler.bind(this))
  }

  document.addEventListener('keydown', this._keydownHandler.bind(this))
};

Carousel.prototype.init = function() {
  this.initControls()
  this.initIndicators()
  this._initListeners()
  this.slides[this.currentSlide].classList.add('active')
  if (this.isPlaying) this._tick()
}

function SwipeCarousel(settings = {}) {
  Carousel.call(this, settings)
  this.swipeStartX = null
  this.swipeEndX = null
}

SwipeCarousel.prototype = Object.create(Carousel.prototype)
SwipeCarousel.prototype.constructor = SwipeCarousel

SwipeCarousel.prototype._initListeners = function() {
  Carousel.prototype._initListeners.call(this)

  this.slidesContainer.addEventListener('touchstart', this._swipeStart.bind(this), { passive: true })
  this.slidesContainer.addEventListener('mousedown', this._swipeStart.bind(this))
  this.slidesContainer.addEventListener('touchend', this._swipeEnd.bind(this))
  this.slidesContainer.addEventListener('mouseup', this._swipeEnd.bind(this))
}

SwipeCarousel.prototype._swipeStart = function(e) {
  this.swipeStartX = e instanceof MouseEvent ? e.clientX : e.changedTouches[0].clientX
}

SwipeCarousel.prototype._swipeEnd = function(e) {
  this.swipeEndX = e instanceof MouseEvent ? e.clientX : e.changedTouches[0].clientX
  const diff = this.swipeEndX - this.swipeStartX
  if (diff > this.SWIPE_THRESHOLD) this._gotoPrev()
  if (diff < -this.SWIPE_THRESHOLD) this._gotoNext()
}


const carousel = new SwipeCarousel()
carousel.init()
