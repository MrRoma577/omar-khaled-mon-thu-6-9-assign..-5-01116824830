 (function() {
    "use strict";

    // ---- get all card wrappers and their inner card elements ----
    const wrappers = document.querySelectorAll('.card-wrapper');
    const cards = [];

    wrappers.forEach((wrapper, index) => {
      const cardEl = wrapper.querySelector('.credit-card');
      if (cardEl) {
        cards.push({
          wrapper: wrapper,
          card: cardEl,
          currentRotation: 0
        });
      }
    });

    // ---- rotation limits: 0° = front, 180° = back ----
    const MIN_ROTATION = 0;
    const MAX_ROTATION = 180;

    // ---- update a single card based on X coordinate ----
    function updateCardRotation(cardData, clientX) {
      const wrapper = cardData.wrapper;
      const rect = wrapper.getBoundingClientRect();
      
      // relative X position inside the wrapper (0..1)
      let relativeX = (clientX - rect.left) / rect.width;
      relativeX = Math.min(1, Math.max(0, relativeX));

      // map to rotation: 0 → 0°, 1 → 180°
      const rotation = relativeX * (MAX_ROTATION - MIN_ROTATION) + MIN_ROTATION;
      const rounded = Math.round(rotation * 100) / 100;
      cardData.currentRotation = rounded;

      // apply transform
      cardData.card.style.transform = `rotateY(${rounded}deg)`;
    }

    // ---- reset a card to front (0°) ----
    function resetCard(cardData) {
      cardData.card.style.transform = `rotateY(0deg)`;
      cardData.currentRotation = 0;
    }

    // ---- mouse move handler for a specific wrapper ----
    function createMouseMoveHandler(cardData) {
      return function(e) {
        e.preventDefault();
        updateCardRotation(cardData, e.clientX);
      };
    }

    // ---- touch move handler for a specific wrapper ----
    function createTouchMoveHandler(cardData) {
      return function(e) {
        e.preventDefault();
        const touch = e.touches[0];
        if (!touch) return;
        updateCardRotation(cardData, touch.clientX);
      };
    }

    // ---- attach events to each card ----
    cards.forEach((cardData) => {
      const wrapper = cardData.wrapper;

      // mouse events
      const mouseMoveHandler = createMouseMoveHandler(cardData);
      wrapper.addEventListener('mousemove', mouseMoveHandler);
      wrapper.addEventListener('mouseleave', function() {
        resetCard(cardData);
      });

      // touch events
      const touchMoveHandler = createTouchMoveHandler(cardData);
      wrapper.addEventListener('touchmove', touchMoveHandler, { passive: false });
      wrapper.addEventListener('touchend', function() {
        resetCard(cardData);
      });
      wrapper.addEventListener('touchcancel', function() {
        resetCard(cardData);
      });

      // store handlers for cleanup (optional, but good practice)
      wrapper._mouseHandler = mouseMoveHandler;
      wrapper._touchHandler = touchMoveHandler;
    });

    // ---- start all cards at front ----
    cards.forEach(cardData => resetCard(cardData));

    console.log(`💳 ${cards.length} credit cards active — each rotates 180° on horizontal move.`);
  })();