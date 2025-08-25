 (function(){
      const historyEl = document.getElementById('history');
      const resultEl = document.getElementById('result');
      const keys = document.querySelector('.keys');
      const toggleThemeBtn = document.getElementById('toggleTheme');

      let expr = '';
      let justEvaluated = false;

      function formatNumber(n){
        if(n === '' || isNaN(Number(n))) return n;
        const [i,d] = n.split('.');
        const int = Number(i).toLocaleString(undefined);
        return d ? `${int}.${d}` : int;
      }

      function updateDisplay(){
        const safe = expr.replace(/\*/g,'×').replace(/\//g,'÷');
        historyEl.textContent = safe;
        // show last number nicely formatted
        const lastNum = (safe.match(/([\d.]+)(?!.*[\d.])/ )||[])[0];
        if(lastNum){
          const pretty = formatNumber(lastNum);
          resultEl.textContent = safe.replace(/([\d.]+)(?!.*[\d.])/, pretty) || '0';
        }else{
          resultEl.textContent = safe || '0';
        }
      }

      function append(val){
        if(justEvaluated && /[0-9.]/.test(val)) expr = ''; // start new number after equals
        justEvaluated = false;
        // prevent multiple decimals in the same number
        if(val === '.'){
          const parts = expr.split(/([+\-*/%])/);
          const last = parts[parts.length-1] || '';
          if(last.includes('.')) return;
          if(last === '' || /[+\-*/%]/.test(last)) expr += '0';
        }
        // avoid duplicate operators
        if(/[+\-*/%]/.test(val)){
          if(expr === '' && val !== '-') return; // don't start with operator except minus
          if(/[+\-*/%]$/.test(expr)) expr = expr.slice(0,-1);
        }
        expr += val;
        updateDisplay();
      }

      function del(){
        expr = expr.slice(0,-1);
        updateDisplay();
      }

      function clearAll(){
        expr=''; updateDisplay();
      }

      function evaluate(){
        if(!expr) return;
        try{
          const safeExpr = expr.replace(/%/g, '/100*'); // treat % as percentage of preceding number
          const val = Function(`"use strict"; return (${safeExpr})`)();
          const fixed = (Math.round((val + Number.EPSILON) * 1e12) / 1e12).toString();
          historyEl.textContent = expr.replace(/\*/g,'×').replace(/\//g,'÷');
          resultEl.textContent = formatNumber(fixed);
          expr = String(val);
          justEvaluated = true;
        }catch(e){
          resultEl.textContent = 'Error';
          justEvaluated = true;
        }
      }

      keys.addEventListener('click', (e)=>{
        const btn = e.target.closest('button');
        if(!btn) return;
        const action = btn.dataset.action;
        const value = btn.dataset.value;
        if(action === 'clear') return clearAll();
        if(action === 'delete') return del();
        if(action === 'equals') return evaluate();
        append(value);
      });

      window.addEventListener('keydown', (e)=>{
        const k = e.key;
        if(/^[0-9.]$/.test(k)) return append(k);
        if(k === '+') return append('+');
        if(k === '-') return append('-');
        if(k === '*') return append('*');
        if(k === '/') return append('/');
        if(k === '%') return append('%');
        if(k === 'Enter' || k === '='){ e.preventDefault(); return evaluate(); }
        if(k === 'Backspace') return del();
        if(k.toLowerCase() === 'c' && (e.ctrlKey || e.metaKey)) return clearAll();
      });

      // Theme toggle + persist
      const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      const savedTheme = localStorage.getItem('theme');
      if(savedTheme === 'light' || (!savedTheme && prefersLight)) document.documentElement.classList.add('light');
      toggleThemeBtn.addEventListener('click', ()=>{
        document.documentElement.classList.toggle('light');
        localStorage.setItem('theme', document.documentElement.classList.contains('light') ? 'light':'dark');
      });

      updateDisplay();
    })();