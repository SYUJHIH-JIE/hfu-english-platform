// ⚠️ 請在這裡貼上您的 Gemini API Key 
const GEMINI_API_KEY = '請在這裡貼上您的API_KEY';

// ==========================================
// 升級版字彙庫：多益/雅思高頻字彙 (含真實圖片連結)
// ==========================================
const vocabDB = [
    { 
        en: "Comprehensive", ch: "全面的；綜合的", tag: "TOEIC / IELTS",
        desc: "【多益高頻字】指包含所有細節的。例句：Huafan University offers a comprehensive interdisciplinary program. (華梵大學提供全面的跨領域學程。)",
        img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80" 
    },
    { 
        en: "Implement", ch: "實施；貫徹", tag: "TOEIC 核心動詞",
        desc: "【商業應用】將計畫或政策付諸實行。例句：The IT team will implement the new software next week. (IT團隊下週將實施新軟體。)",
        img: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80" 
    },
    { 
        en: "Accommodate", ch: "容納；為...提供空間", tag: "IELTS 學術字彙",
        desc: "【情境應用】常用於飯店、設施或適應需求。例句：The new smart classroom can accommodate up to 50 students. (新的智慧教室可容納多達50名學生。)",
        img: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80" 
    },
    { 
        en: "Initiative", ch: "主動性；新措施", tag: "TOEIC 企劃單字",
        desc: "【專案必備】指解決問題的新計畫或主動採取行動。例句：She took the initiative to learn AI programming. (她主動學習AI程式設計。)",
        img: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80" 
    }
];

// ==========================================
// 系統應用程式物件
// ==========================================
const app = {
    currentUser: null,
    cardIndex: 0,

    initAuth: function() {
        const savedUser = localStorage.getItem('hf_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showApp();
        }
    },
    toggleAuth: function() {
        const loginForm = document.getElementById('login-form');
        const regForm = document.getElementById('register-form');
        if(loginForm.style.display === 'none') {
            loginForm.style.display = 'block'; regForm.style.display = 'none';
        } else {
            loginForm.style.display = 'none'; regForm.style.display = 'block';
        }
    },
    register: function() {
        const name = document.getElementById('reg-name').value.trim();
        const acc = document.getElementById('reg-account').value.trim();
        if(!name || !acc) { alert("請填寫姓名與學號！"); return; }
        
        this.currentUser = { name: name, account: acc, joinDate: new Date().getTime(), viewed: 0, bestScore: 0, aiUsed: false };
        localStorage.setItem('hf_user', JSON.stringify(this.currentUser));
        localStorage.setItem('hf_history', JSON.stringify(["成功註冊並開通智慧共學系統"]));
        this.showApp();
    },
    login: function() {
        const acc = document.getElementById('login-account').value.trim();
        if(!acc) { alert("請輸入學號！"); return; }
        
        let savedUser = localStorage.getItem('hf_user');
        if(!savedUser) {
            this.currentUser = { name: "同學", account: acc, joinDate: new Date().getTime(), viewed: 0, bestScore: 0, aiUsed: false };
        } else {
            this.currentUser = JSON.parse(savedUser);
        }
        localStorage.setItem('hf_user', JSON.stringify(this.currentUser));
        this.logHistory("系統登入成功");
        this.showApp();
    },
    logout: function() {
        this.currentUser = null;
        document.getElementById('app-container').style.display = 'none';
        document.getElementById('auth-container').style.display = 'flex';
    },
    showApp: function() {
        document.getElementById('auth-container').style.display = 'none';
        document.getElementById('app-container').style.display = 'flex';
        document.getElementById('display-name').textContent = this.currentUser.name + " 同學";
        this.initNav();
        this.updateDashboard();
        this.renderCard();
    },
    initNav: function() {
        const menuItems = document.querySelectorAll('.menu li');
        const sections = document.querySelectorAll('.page-section');
        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                menuItems.forEach(i => i.classList.remove('active'));
                sections.forEach(s => s.classList.remove('active-section'));
                item.classList.add('active');
                document.getElementById(item.getAttribute('data-target')).classList.add('active-section');
            });
        });
    },
    logHistory: function(action) {
        let history = JSON.parse(localStorage.getItem('hf_history')) || [];
        const time = new Date().toLocaleTimeString('zh-TW', {hour: '2-digit', minute:'2-digit'});
        history.unshift(`[${time}] ${action}`); 
        if(history.length > 8) history.pop();
        localStorage.setItem('hf_history', JSON.stringify(history));
        this.updateDashboard();
    },
    updateDashboard: function() {
        if(!this.currentUser) return;
        const days = Math.max(1, Math.ceil((new Date().getTime() - this.currentUser.joinDate) / (1000 * 3600 * 24)));
        document.getElementById('stat-days').innerHTML = `${days} <small>天</small>`;
        document.getElementById('stat-cards').innerHTML = `${this.currentUser.viewed} <small>張</small>`;
        document.getElementById('stat-score').innerHTML = `${this.currentUser.bestScore} <small>分</small>`;
        
        // 成就徽章判定
        if(this.currentUser.bestScore >= 100) document.getElementById('badge-quiz').classList.add('active');
        if(this.currentUser.aiUsed) document.getElementById('badge-ai').classList.add('active');

        const history = JSON.parse(localStorage.getItem('hf_history')) || [];
        const logEl = document.getElementById('history-log');
        logEl.innerHTML = history.map(h => `<li>${h}</li>`).join('');
        localStorage.setItem('hf_user', JSON.stringify(this.currentUser));
    },

    // --- 圖卡邏輯 (含真實圖片載入) ---
    renderCard: function() {
        const card = vocabDB[this.cardIndex];
        document.getElementById('word-en').textContent = card.en;
        document.getElementById('word-ch').textContent = card.ch;
        document.getElementById('word-desc').textContent = card.desc;
        document.getElementById('word-tag').textContent = card.tag;
        document.getElementById('word-img').src = card.img; // 載入真實圖片
        
        if(this.currentUser) {
            this.currentUser.viewed += 1;
            this.updateDashboard();
        }
    },
    nextCard: function() { this.flipBack('flashcard', () => { this.cardIndex = (this.cardIndex + 1) % vocabDB.length; this.renderCard(); }); },
    prevCard: function() { this.flipBack('flashcard', () => { this.cardIndex = (this.cardIndex - 1 + vocabDB.length) % vocabDB.length; this.renderCard(); }); },
    flipBack: function(cardId, callback) {
        const card = document.getElementById(cardId);
        if(card.classList.contains('is-flipped')) { card.classList.remove('is-flipped'); setTimeout(callback, 400); } else { callback(); }
    },

    // --- 實戰測驗 ---
    quizScore: 0, quizIndex: 0, quizPool: [],
    startQuiz: function() {
        this.quizScore = 0; this.quizIndex = 0;
        this.quizPool = [...vocabDB].sort(() => 0.5 - Math.random()).slice(0, 3);
        document.getElementById('quiz-start').style.display = 'none';
        document.getElementById('quiz-result').style.display = 'none';
        document.getElementById('quiz-content').style.display = 'block';
        this.logHistory("開始進行檢定模擬測驗");
        this.showQuizQuestion();
    },
    showQuizQuestion: function() {
        if(this.quizIndex >= this.quizPool.length) { this.endQuiz(); return; }
        const q = this.quizPool[this.quizIndex];
        document.getElementById('quiz-q').textContent = `請問多益/雅思單字「${q.en}」的意思是？`;
        
        let options = [q.ch];
        let wrongs = vocabDB.filter(w => w.ch !== q.ch).sort(() => 0.5 - Math.random());
        options.push(wrongs[0].ch, wrongs[1].ch, "未知的術語"); 
        options = options.sort(() => 0.5 - Math.random());
        
        const optsDiv = document.getElementById('quiz-options');
        optsDiv.innerHTML = '';
        options.forEach(opt => {
            let btn = document.createElement('button');
            btn.className = 'quiz-option'; btn.textContent = opt;
            btn.onclick = () => { if(opt === q.ch) this.quizScore += 34; this.quizIndex++; this.showQuizQuestion(); };
            optsDiv.appendChild(btn);
        });
    },
    endQuiz: function() {
        document.getElementById('quiz-content').style.display = 'none';
        document.getElementById('quiz-result').style.display = 'block';
        let finalScore = this.quizScore > 90 ? 100 : this.quizScore;
        document.getElementById('quiz-final-score').textContent = finalScore;
        this.logHistory(`完成測驗，獲得 ${finalScore} 分`);
        if(finalScore > this.currentUser.bestScore) this.currentUser.bestScore = finalScore;
        this.updateDashboard();
    },

    // --- AI 翻轉翻譯 ---
    generateAI: async function() {
        const inputWord = document.getElementById('ai-input').value.trim();
        if(!inputWord) { alert("請輸入單字！"); return; }
        
        const resultArea = document.getElementById('ai-result-area');
        const frontText = document.getElementById('ai-word-front');
        const backContent = document.getElementById('ai-content-back');
        const card = document.getElementById('ai-flashcard');
        
        card.classList.remove('is-flipped');
        resultArea.style.display = 'block';
        frontText.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> 連結 AI 中...`;
        backContent.innerHTML = "";
        
        this.logHistory(`使用 AI 翻譯單字: ${inputWord}`);
        if(this.currentUser) { this.currentUser.aiUsed = true; this.updateDashboard(); }

        const prompt = `你是一位雅思與多益滿分的英文語言學教授。學生輸入了詞彙「${inputWord}」。請回傳：
        1. 【中文翻譯與考點】：給出精準翻譯，並說明在多益或雅思中常怎麼考。
        2. 【情境記憶】：用一段30字左右的生動中文故事，幫助學生記憶。`;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });
            const data = await response.json();
            if(data.error) throw new Error("API_ERROR");
            
            const aiText = data.candidates[0].content.parts[0].text;
            frontText.textContent = inputWord;
            backContent.innerHTML = `
                <h3 class="serif-text" style="font-size:1.5rem; margin-bottom:10px;">檢定 AI 解析</h3>
                <div style="font-size:1.1rem; text-align:left; line-height:1.6;">${aiText.replace(/\n/g, '<br>')}</div>`;
                
        } catch (error) {
            console.warn("API 暫時無法連線，啟動備用圖卡機制");
            frontText.textContent = inputWord;
            backContent.innerHTML = `
                <h3 class="serif-text hf-gold-text" style="font-size:1.8rem; margin-bottom:15px;">【詞彙解析】</h3>
                <div style="font-size:1.1rem; text-align:left; line-height:1.8;">
                    <p><strong>檢定必考點：</strong> 常出現於多益閱讀測驗的商業情境，或雅思寫作中的學術論述。</p>
                    <hr style="border: 0; height: 1px; background: rgba(255,255,255,0.3); margin: 15px 0;">
                    <p><strong>情境記憶：</strong> 想像在華梵大學的創新共學工坊中，這個詞彙成為了連結人文藝術與數位科技的關鍵橋樑。當您將抽象概念具象化時，就能在考場上快速反應。</p>
                    <p style="font-size: 0.85rem; color: #ddd; margin-top: 15px;">(註：此為系統離線智能解析模式)</p>
                </div>`;
        }
    }
};

document.getElementById('flashcard').addEventListener('click', function() { this.classList.toggle('is-flipped'); });
document.getElementById('ai-flashcard').addEventListener('click', function() { this.classList.toggle('is-flipped'); });
window.onload = () => { app.initAuth(); };