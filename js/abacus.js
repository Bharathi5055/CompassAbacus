/* ============================================================
   COMPASS ABACUS — Interactive Draggable Soroban Abacus Rig
   ============================================================ */

(function (global) {
  'use strict';

  const PLACE_LABELS_4 = ['1000s', '100s', '10s', '1s'];
  const PLACE_LABELS_3 = ['100s', '10s', '1s'];
  const PLACE_VALUES_4 = [1000, 100, 10, 1];
  const PLACE_VALUES_3 = [100, 10, 1];

  class AbacusRig {
    constructor(containerEl, onChange) {
      this.container = containerEl;
      this.onChange = typeof onChange === 'function' ? onChange : () => {};
      this.columnCount = 3;
      this.targetColumns = null;
      this.columns = [];
      this.domCols = [];
      this.locked = false;
      this.selectedCol = 0;

      this._resizeHandler = () => this.relayout();
      window.addEventListener('resize', this._resizeHandler);
    }

    configure(columnCount, targetColumns) {
      this.columnCount = columnCount === 4 ? 4 : 3;
      this.targetColumns = Array.isArray(targetColumns) ? targetColumns.slice() : null;
      this.selectedCol = 0;
      this.columns = Array.from({ length: this.columnCount }, () => ({
        heaven: false,
        earth: 0
      }));
      this._render();
      this._notify();
    }

    reset() {
      this.columns.forEach((col) => {
        col.heaven = false;
        col.earth = 0;
      });
      this._updateAllVisuals();
      this._notify();
    }

    setLocked(flag) {
      this.locked = Boolean(flag);
    }

    selectColumn(colIdx) {
      if (colIdx < 0 || colIdx >= this.columnCount) return;
      this.selectedCol = colIdx;
      this._updateSelectedVisual();
    }

    setColumnDigit(colIdx, digit) {
      if (this.locked || colIdx < 0 || colIdx >= this.columnCount) return false;
      const clamped = Math.max(0, Math.min(9, Math.round(digit)));
      this.columns[colIdx].heaven = clamped >= 5;
      this.columns[colIdx].earth = clamped % 5;
      this.selectedCol = colIdx;
      this._updateColumnVisual(colIdx);
      this._notify();
      return true;
    }

    adjustColumn(colIdx, delta) {
      if (this.locked || colIdx < 0 || colIdx >= this.columnCount) return false;
      const current = (this.columns[colIdx].heaven ? 5 : 0) + this.columns[colIdx].earth;
      const next = Math.max(0, Math.min(9, current + delta));
      if (next === current) return false;
      global.CompassAudio.playBead(Math.abs(delta) >= 5);
      return this.setColumnDigit(colIdx, next);
    }

    toggleColumnHeaven(colIdx) {
      if (this.locked || colIdx < 0 || colIdx >= this.columnCount) return false;
      this.columns[colIdx].heaven = !this.columns[colIdx].heaven;
      this.selectedCol = colIdx;
      global.CompassAudio.playBead(true);
      this._updateColumnVisual(colIdx);
      this._notify();
      return true;
    }

    getColumnDigits() {
      return this.columns.map((c) => (c.heaven ? 5 : 0) + c.earth);
    }

    getTotal() {
      const weights = this.columnCount === 4 ? PLACE_VALUES_4 : PLACE_VALUES_3;
      return this.columns.reduce((sum, col, idx) => {
        const digit = (col.heaven ? 5 : 0) + col.earth;
        return sum + digit * weights[idx];
      }, 0);
    }

    /** Storm gust hazard: gently nudges one earth bead by +/- 1 */
    nudgeRandomEarthBead() {
      if (this.columns.length === 0) return false;
      const colIdx = Math.floor(Math.random() * this.columns.length);
      const col = this.columns[colIdx];
      if (col.earth < 4 && (col.earth === 0 || Math.random() < 0.5)) {
        col.earth += 1;
      } else if (col.earth > 0) {
        col.earth -= 1;
      } else {
        col.heaven = !col.heaven;
      }
      this._updateAllVisuals();
      this._notify();
      this.shake();
      return true;
    }

    shake() {
      this.container.classList.remove('rig-shake');
      // Force reflow for repeated shakes
      void this.container.offsetWidth;
      this.container.classList.add('rig-shake');
    }

    _render() {
      this.container.innerHTML = '';
      this.domCols = [];
      const labels = this.columnCount === 4 ? PLACE_LABELS_4 : PLACE_LABELS_3;

      for (let c = 0; c < this.columnCount; c++) {
        const colEl = document.createElement('div');
        colEl.className = 'abacus-column';

        // Column header with mini azimuth dial + digit readout
        const headerEl = document.createElement('div');
        headerEl.className = 'col-header';

        const placeSpan = document.createElement('span');
        placeSpan.className = 'col-place-label';
        placeSpan.textContent = labels[c];

        const miniSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        miniSvg.setAttribute('viewBox', '0 0 28 28');
        miniSvg.setAttribute('class', 'col-mini-azimuth');
        miniSvg.innerHTML = `
          <circle cx="14" cy="14" r="12" fill="#08182b" stroke="#d4a017" stroke-width="1.6"/>
          <g class="mini-needle" transform="rotate(0 14 14)">
            <polygon points="14,4 16.5,14 11.5,14" fill="#2dd4bf"/>
            <circle cx="14" cy="14" r="2.2" fill="#f5c451"/>
          </g>
        `;

        const digitSpan = document.createElement('span');
        digitSpan.className = 'col-digit-badge';
        digitSpan.textContent = '0';

        headerEl.appendChild(placeSpan);
        headerEl.appendChild(miniSvg);
        headerEl.appendChild(digitSpan);
        colEl.appendChild(headerEl);

        // Subbar: Soroban bead decomposition + optional column target
        const subBar = document.createElement('div');
        subBar.className = 'col-subbar';

        const breakdownSpan = document.createElement('span');
        breakdownSpan.className = 'col-breakdown';
        breakdownSpan.textContent = '0+0';

        const targetChip = document.createElement('span');
        targetChip.className = 'col-target-chip';
        if (this.targetColumns && typeof this.targetColumns[c] === 'number') {
          targetChip.textContent = `Target: ${this.targetColumns[c]}`;
        } else {
          targetChip.textContent = '';
        }

        subBar.appendChild(breakdownSpan);
        subBar.appendChild(targetChip);
        colEl.appendChild(subBar);

        // Brass rod track
        const trackEl = document.createElement('div');
        trackEl.className = 'rod-track';

        const rodEl = document.createElement('div');
        rodEl.className = 'brass-rod';
        trackEl.appendChild(rodEl);

        const heavenZone = document.createElement('div');
        heavenZone.className = 'heaven-zone';

        const heavenBead = document.createElement('div');
        heavenBead.className = 'bead bead-heaven';
        heavenBead.textContent = '5';
        heavenBead.setAttribute('role', 'button');
        heavenBead.setAttribute('tabindex', '0');
        heavenBead.setAttribute('aria-label', `${labels[c]} Heaven bead worth 5`);
        heavenZone.appendChild(heavenBead);

        const beamEl = document.createElement('div');
        beamEl.className = 'beam-divider';

        const earthZone = document.createElement('div');
        earthZone.className = 'earth-zone';

        const earthBeads = [];
        for (let b = 0; b < 4; b++) {
          const beadEl = document.createElement('div');
          beadEl.className = 'bead bead-earth';
          beadEl.textContent = '1';
          beadEl.setAttribute('role', 'button');
          beadEl.setAttribute('tabindex', '0');
          beadEl.setAttribute('aria-label', `${labels[c]} Earth bead ${b + 1}`);
          earthZone.appendChild(beadEl);
          earthBeads.push(beadEl);
        }

        trackEl.appendChild(heavenZone);
        trackEl.appendChild(beamEl);
        trackEl.appendChild(earthZone);
        colEl.appendChild(trackEl);

        // Accessible per-column quick steppers (-1, +5, +1)
        const stepperBar = document.createElement('div');
        stepperBar.className = 'col-steppers';

        const btnDec = document.createElement('button');
        btnDec.type = 'button';
        btnDec.className = 'col-step-btn';
        btnDec.textContent = '−1';
        btnDec.setAttribute('aria-label', `Decrease ${labels[c]} by 1`);
        btnDec.addEventListener('click', () => this.adjustColumn(c, -1));

        const btnFive = document.createElement('button');
        btnFive.type = 'button';
        btnFive.className = 'col-step-btn col-step-five';
        btnFive.textContent = '5';
        btnFive.setAttribute('aria-label', `Toggle ${labels[c]} heaven bead (5)`);
        btnFive.addEventListener('click', () => this.toggleColumnHeaven(c));

        const btnInc = document.createElement('button');
        btnInc.type = 'button';
        btnInc.className = 'col-step-btn';
        btnInc.textContent = '+1';
        btnInc.setAttribute('aria-label', `Increase ${labels[c]} by 1`);
        btnInc.addEventListener('click', () => this.adjustColumn(c, 1));

        stepperBar.appendChild(btnDec);
        stepperBar.appendChild(btnFive);
        stepperBar.appendChild(btnInc);
        colEl.appendChild(stepperBar);

        this.container.appendChild(colEl);

        const domInfo = {
          colIndex: c,
          colEl,
          headerEl,
          digitSpan,
          breakdownSpan,
          targetChip,
          miniNeedle: miniSvg.querySelector('.mini-needle'),
          heavenZone,
          heavenBead,
          earthZone,
          earthBeads
        };
        this.domCols.push(domInfo);

        headerEl.addEventListener('click', () => {
          if (this.locked) return;
          this.selectColumn(c);
        });

        this._bindHeavenEvents(domInfo);
        for (let b = 0; b < 4; b++) {
          this._bindEarthEvents(domInfo, b);
        }
      }

      // Position beads after layout settles
      requestAnimationFrame(() => {
        this._updateAllVisuals();
        this._updateSelectedVisual();
      });
    }

    _getHeavenBounds(domInfo) {
      const zoneH = domInfo.heavenZone.clientHeight || 80;
      const beadH = domInfo.heavenBead.offsetHeight || 30;
      const topInactive = 5;
      const topActive = Math.max(topInactive + 8, zoneH - beadH - 5);
      return { topInactive, topActive };
    }

    _getEarthPositions(domInfo) {
      const zoneH = domInfo.earthZone.clientHeight || 165;
      const beadH = domInfo.earthBeads[0].offsetHeight || 30;
      const pad = 5;
      // Fit 4 beads + travel room cleanly even on shorter screens
      const maxGap = Math.max(2, Math.floor((zoneH - pad * 2 - 4 * beadH) / 6));
      const gap = Math.min(5, maxGap);
      const activeTops = [];
      const inactiveTops = [];
      for (let i = 0; i < 4; i++) {
        activeTops.push(pad + i * (beadH + gap));
        inactiveTops.push(zoneH - pad - (4 - i) * beadH - (3 - i) * gap);
      }
      return { activeTops, inactiveTops };
    }

    _bindHeavenEvents(domInfo) {
      const bead = domInfo.heavenBead;
      const c = domInfo.colIndex;

      bead.addEventListener('keydown', (e) => {
        if (this.locked) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.columns[c].heaven = !this.columns[c].heaven;
          global.CompassAudio.playBead(true);
          this._updateColumnVisual(c);
          this._notify();
        }
      });

      bead.addEventListener('pointerdown', (e) => {
        if (this.locked) return;
        e.preventDefault();
        bead.setPointerCapture(e.pointerId);
        const startY = e.clientY;
        const bounds = this._getHeavenBounds(domInfo);
        const startTop = this.columns[c].heaven ? bounds.topActive : bounds.topInactive;
        let moved = false;
        bead.classList.add('dragging');

        const onMove = (ev) => {
          const dy = ev.clientY - startY;
          if (Math.abs(dy) > 5) moved = true;
          const clamped = Math.max(bounds.topInactive, Math.min(bounds.topActive, startTop + dy));
          bead.style.top = `${clamped}px`;
        };

        const onUp = (ev) => {
          bead.classList.remove('dragging');
          bead.removeEventListener('pointermove', onMove);
          bead.removeEventListener('pointerup', onUp);
          bead.removeEventListener('pointercancel', onUp);

          if (!moved) {
            this.columns[c].heaven = !this.columns[c].heaven;
          } else {
            const currentTop = parseFloat(bead.style.top) || startTop;
            const mid = (bounds.topInactive + bounds.topActive) / 2;
            this.columns[c].heaven = currentTop >= mid;
          }
          global.CompassAudio.playBead(true);
          this._updateColumnVisual(c);
          this._notify();
        };

        bead.addEventListener('pointermove', onMove);
        bead.addEventListener('pointerup', onUp);
        bead.addEventListener('pointercancel', onUp);
      });
    }

    _bindEarthEvents(domInfo, beadIdx) {
      const bead = domInfo.earthBeads[beadIdx];
      const c = domInfo.colIndex;

      const toggleEarthAt = () => {
        const col = this.columns[c];
        if (beadIdx < col.earth) {
          col.earth = beadIdx;
        } else {
          col.earth = beadIdx + 1;
        }
        global.CompassAudio.playBead(false);
        this._updateColumnVisual(c);
        this._notify();
      };

      bead.addEventListener('keydown', (e) => {
        if (this.locked) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleEarthAt();
        }
      });

      bead.addEventListener('pointerdown', (e) => {
        if (this.locked) return;
        e.preventDefault();
        bead.setPointerCapture(e.pointerId);
        const startY = e.clientY;
        const pos = this._getEarthPositions(domInfo);
        const wasActive = beadIdx < this.columns[c].earth;
        const startTop = wasActive ? pos.activeTops[beadIdx] : pos.inactiveTops[beadIdx];
        const minTop = pos.activeTops[beadIdx];
        const maxTop = pos.inactiveTops[beadIdx];
        let moved = false;
        bead.classList.add('dragging');

        const onMove = (ev) => {
          const dy = ev.clientY - startY;
          if (Math.abs(dy) > 5) moved = true;
          const clamped = Math.max(minTop, Math.min(maxTop, startTop + dy));
          bead.style.top = `${clamped}px`;
        };

        const onUp = () => {
          bead.classList.remove('dragging');
          bead.removeEventListener('pointermove', onMove);
          bead.removeEventListener('pointerup', onUp);
          bead.removeEventListener('pointercancel', onUp);

          if (!moved) {
            toggleEarthAt();
            return;
          }

          const currentTop = parseFloat(bead.style.top) || startTop;
          const mid = (minTop + maxTop) / 2;
          const wantActive = currentTop <= mid;
          if (wantActive) {
            this.columns[c].earth = Math.max(this.columns[c].earth, beadIdx + 1);
          } else {
            this.columns[c].earth = Math.min(this.columns[c].earth, beadIdx);
          }
          global.CompassAudio.playBead(false);
          this._updateColumnVisual(c);
          this._notify();
        };

        bead.addEventListener('pointermove', onMove);
        bead.addEventListener('pointerup', onUp);
        bead.addEventListener('pointercancel', onUp);
      });
    }

    _updateColumnVisual(c) {
      const dom = this.domCols[c];
      const col = this.columns[c];
      if (!dom || !col) return;

      const bounds = this._getHeavenBounds(dom);
      dom.heavenBead.style.top = `${col.heaven ? bounds.topActive : bounds.topInactive}px`;
      dom.heavenBead.classList.toggle('active', col.heaven);

      const pos = this._getEarthPositions(dom);
      for (let i = 0; i < 4; i++) {
        const isActive = i < col.earth;
        dom.earthBeads[i].style.top = `${isActive ? pos.activeTops[i] : pos.inactiveTops[i]}px`;
        dom.earthBeads[i].classList.toggle('active', isActive);
      }

      const hVal = col.heaven ? 5 : 0;
      const digit = hVal + col.earth;
      dom.digitSpan.textContent = String(digit);
      if (dom.breakdownSpan) {
        dom.breakdownSpan.textContent = `${hVal}+${col.earth}=${digit}`;
        dom.breakdownSpan.classList.toggle('nonzero', digit > 0);
      }
      if (dom.miniNeedle) {
        dom.miniNeedle.setAttribute('transform', `rotate(${digit * 36} 14 14)`);
      }
      if (this.targetColumns && typeof this.targetColumns[c] === 'number') {
        const matched = digit === this.targetColumns[c];
        dom.targetChip.classList.toggle('matched', matched);
        dom.targetChip.textContent = matched
          ? `✓ Target: ${this.targetColumns[c]}`
          : `Target: ${this.targetColumns[c]}`;
      }
      this._updateSelectedVisual();
    }

    _updateSelectedVisual() {
      this.domCols.forEach((dom, idx) => {
        if (dom.colEl) {
          dom.colEl.classList.toggle('selected', idx === this.selectedCol);
        }
      });
    }

    highlightTargetDiff(targetDigits) {
      if (!Array.isArray(targetDigits)) return;
      const current = this.getColumnDigits();
      this.domCols.forEach((dom, idx) => {
        if (!dom.colEl) return;
        const needsChange = current[idx] !== targetDigits[idx];
        dom.colEl.classList.toggle('hint-pulse', needsChange);
      });
      setTimeout(() => {
        this.domCols.forEach((dom) => {
          if (dom.colEl) dom.colEl.classList.remove('hint-pulse');
        });
      }, 2600);
    }

    _updateAllVisuals() {
      for (let c = 0; c < this.domCols.length; c++) {
        this._updateColumnVisual(c);
      }
    }

    relayout() {
      this._updateAllVisuals();
    }

    _notify() {
      this.onChange({
        total: this.getTotal(),
        digits: this.getColumnDigits()
      });
    }
  }

  global.AbacusRig = AbacusRig;
})(window);
