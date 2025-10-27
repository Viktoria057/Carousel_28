
class Carousel {
  constructor(settings = {}) {
    const defaults = {
      containerId: '#carousel',
      slidesContainerId: '#slides-container',
      slideSelector: '.slide',
      indicatorSelector: '.indicator',
      indicatorsContainerId: '#indicators-container',
      prevBtnId: '#previous-btn',
      nextBtnId: '#next-btn',
      pauseBtnId: '#pause-btn',
      interval: 2000,
      isPlaying: true,
      swipeThreshold: 100,
    }

    this.settings = { ...defaults, ...settings }

    this.container = document.querySelector(this.settings.containerId)
    this.slidesContainer = this.container.querySelector(this.settings.slidesContainerId)
    this.slides = this.container.querySelectorAll(this.settings.slideSelector)

    this.currentSlide = 0
    this.SLIDES_COUNT = this.slides.length
    this.TIMER_INTERVAL = this.settings.interval
    this.SWIPE_THRESHOLD = this.settings.swipeThreshold
    this.isPlaying = this.settings.isPlaying
    this.timerId = null
  }

 
  _initControls() {
    const controlsContainer = document.createElement('div')
    controlsContainer.setAttribute('id', 'controls-container')

    controlsContainer.innerHTML = `
      <div class="controls" id="pause-btn">Pause</div>
      <div class="controls" id="previous-btn">Previous</div>
      <div class="controls" id="next-btn">Next</div>
    `

    this.container.append(controlsContainer)

    this.pauseBtn = controlsContainer.querySelector('#pause-btn')
    this.prevBtn = controlsContainer.querySelector('#previous-btn')
    this.nextBtn = controlsContainer.querySelector('#next-btn')
  }

  _initIndicators() {
    const indicatorsContainer = document.createElement('div')
    indicatorsContainer.setAttribute('id', 'indicators-container')
    indicatorsContainer.classList.add('indicators')

    for (let i = 0; i < this.SLIDES_COUNT; i++) {
      const span = document.createElement('span')
      span.classList.add('indicator')
      if (i === 0) span.classList.add('active')
      span.dataset.slideTo = i
      indicatorsContainer.append(span)
    }

    this.container.append(indicatorsContainer)
    this.indicatorContainer = indicatorsContainer
    this.indicators = indicatorsContainer.querySelectorAll('.indicator')
  }

  _tick() {
    this.timerId = setInterval(() => this._gotoNext(), this.TIMER_INTERVAL)
  }

  _gotoNth(n) {
    this.slides[this.currentSlide].classList.remove('active')
    this.indicators[this.currentSlide].classList.remove('active')

    this.currentSlide = (n + this.SLIDES_COUNT) % this.SLIDES_COUNT

    this.slides[this.currentSlide].classList.add('active')
    this.indicators[this.currentSlide].classList.add('active')
  }

  _gotoPrev() {
    this._gotoNth(this.currentSlide - 1)
  }

  _gotoNext() {
    this._gotoNth(this.currentSlide + 1)
  }

  _pause() {
    if (!this.isPlaying) return
    clearInterval(this.timerId)
    this.isPlaying = false
    this.pauseBtn.innerHTML = 'Play'
  }

  _play() {
    if (this.isPlaying) return
    this.isPlaying = true
    this.pauseBtn.innerHTML = 'Pause'
    this._tick()
  }

  _togglePlay() {
    this.isPlaying ? this._pause() : this._play()
  }

  _keydownHandler = (e) => {
    if (e.code === 'ArrowLeft') this._gotoPrev()
    if (e.code === 'ArrowRight') this._gotoNext()
    if (e.code === 'Space') {
      e.preventDefault()
      this._togglePlay()
    }
  }

  _indicatorHandler = (e) => {
    const { target } = e
    if (target && target.classList.contains('indicator')) {
      this._pause()
      this._gotoNth(+target.dataset.slideTo)
    }
  }

  _initListeners() {
    this.pauseBtn.addEventListener('click', () => this._togglePlay())
    this.prevBtn.addEventListener('click', () => {
      this._gotoPrev()
      this._pause()
    })
    this.nextBtn.addEventListener('click', () => {
      this._gotoNext()
      this._pause()
    })
    this.indicatorContainer.addEventListener('click', this._indicatorHandler)
    document.addEventListener('keydown', this._keydownHandler)
  }

  init() {
    this._initControls()
    this._initIndicators()
    this._initListeners()
    this.slides[this.currentSlide].classList.add('active')
    if (this.isPlaying) this._tick()
  }
}

class SwipeCarousel extends Carousel {
  constructor(settings = {}) {
    super(settings)
    this.swipeStartX = null
    this.swipeEndX = null
  }

  _initListeners() {
    super._initListeners()
    this.slidesContainer.addEventListener('touchstart', this._swipeStart.bind(this), { passive: true })
    this.slidesContainer.addEventListener('mousedown', this._swipeStart.bind(this))
    this.slidesContainer.addEventListener('touchend', this._swipeEnd.bind(this))
    this.slidesContainer.addEventListener('mouseup', this._swipeEnd.bind(this))
  }

  _swipeStart(e) {
    this.swipeStartX = e instanceof MouseEvent ? e.clientX : e.changedTouches[0].clientX
  }

  _swipeEnd(e) {
    this.swipeEndX = e instanceof MouseEvent ? e.clientX : e.changedTouches[0].clientX
    const diff = this.swipeEndX - this.swipeStartX
    if (diff > this.SWIPE_THRESHOLD) this._gotoPrev()
    if (diff < -this.SWIPE_THRESHOLD) this._gotoNext()
  }
}

const carousel = new SwipeCarousel()
carousel.init()
