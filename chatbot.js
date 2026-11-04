/* ═══════════════════════════════════════════════════
   SAMMY'S ASSISTANT — knowledge-based chatbot
   No API key required. Pure client-side keyword matching
   over a curated knowledge base about Sammy's work.
═══════════════════════════════════════════════════ */

(function () {
  "use strict";

  // ── KNOWLEDGE BASE ─────────────────────────────
  // Each entry: keywords (matched against user input) + answer (HTML allowed).
  const KB = [
    {
      id: "greeting",
      keywords: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "sup", "yo"],
      answer:
        "Hey! 👋 I'm Sammy's assistant. Ask me about his projects, skills, background, or how to get in touch.",
    },
    {
      id: "who",
      keywords: ["who is sammy", "who are you", "about sammy", "tell me about", "who is oladipupo", "introduce"],
      answer:
        "Oladipupo Samuel (Sammy) is a Data Scientist, ML Engineer, Web Developer & Graphics Designer from Nigeria 🇳🇬, currently studying Data Science at SQI College of ICT. He builds ML models, full-stack web apps, and brand visuals — all with a strong focus on clean, premium design.",
    },
    {
      id: "school",
      keywords: ["school", "college", "study", "student", "university", "education", "sqi"],
      answer:
        "Sammy is a Data Science student at SQI College of ICT in Nigeria.",
    },
    {
      id: "skills",
      keywords: ["skill", "tech stack", "technologies", "what can you do", "languages", "tools", "stack"],
      answer:
        "Sammy works across Python, Machine Learning, Deep Learning (TensorFlow/Keras, Scikit-learn), Power BI, Django, Data Analysis, Web Scraping, and Graphics Design. Check the Skills section above for the full breakdown with proficiency levels.",
    },
    {
      id: "mynaijadiet",
      keywords: ["mynaijadiet", "naija diet", "nigerian diet", "meal recommendation", "diet app", "lightgbm", "meal"],
      answer:
        "<strong>MyNaijaDiet</strong> is Sammy's flagship ML project — a Nigerian meal recommendation system built on a culturally accurate dataset of ~124 real Nigerian meal pairings (like 'Akara and Pap'). He trained and compared Random Forest, ANN, and LSTM models before selecting <strong>LightGBM</strong> at ~88% test accuracy. It's a full-stack Django app with PostgreSQL, deployed live at <a href='https://mynaijadiet.onrender.com' target='_blank' rel='noopener'>mynaijadiet.onrender.com</a>.",
    },
    {
      id: "sentiscope",
      keywords: ["sentiscope", "sentiment", "news analysis", "huggingface", "hugging face", "nlp project"],
      answer:
        "<strong>SentiScope AI</strong> is a live news sentiment intelligence dashboard that analyzes breaking news in real time using Hugging Face Transformers. It has a custom electric-teal 'signal/pulse' design system with an animated SVG hero.",
    },
    {
      id: "azers",
      keywords: ["azers", "azers squad", "creative platform", "artist platform"],
      answer:
        "<strong>Azers Squad</strong> is a Django platform Sammy built for Nigerian creative artists and brands — homepage mosaics pulled live from the database, paginated artist/brand listings, and a standalone admin dashboard with Chart.js analytics and light/dark mode.",
    },
    {
      id: "cancer",
      keywords: ["cancer", "diagnostic", "healthcare ai", "medical ai"],
      answer:
        "The <strong>AI Cancer Diagnostic Tool</strong> is a machine learning classifier trained to flag cancer diagnostic indicators from clinical data, built with Python and Scikit-learn.",
    },
    {
      id: "cartoonify",
      keywords: ["cartoonify", "cartoon", "opencv", "image processing", "computer vision"],
      answer:
        "<strong>Cartoonify</strong> is a computer vision tool that converts photos into stylized cartoon-effect images using edge detection and color quantization, built with Python and OpenCV.",
    },
    {
      id: "loan",
      keywords: ["loan", "streamlit", "loan prediction"],
      answer:
        "The <strong>Loan Prediction Model</strong> predicts loan approval likelihood from applicant data, wrapped in an interactive Streamlit app for real-time predictions.",
    },
    {
      id: "powerbi",
      keywords: ["power bi", "powerbi", "dashboard", "business intelligence", "bi project"],
      answer:
        "Sammy's <strong>Power BI Sales Analytics</strong> project covers the full pipeline — cleaning, transforming, and visualizing raw sales data into an interactive BI dashboard.",
    },
    {
      id: "projects_general",
      keywords: ["project", "projects", "portfolio", "what have you built", "work", "showcase"],
      answer:
        "Sammy has 18+ projects spanning Data/ML, Web Dev, and Design — including MyNaijaDiet (a Nigerian meal recommender), SentiScope AI (live sentiment dashboard), Azers Squad (creative artist platform), and several eCommerce/web builds. Scroll to the Projects section and filter by category to explore them all.",
    },
    {
      id: "hire",
      keywords: ["hire", "available", "freelance", "work with you", "collaborate", "job", "opportunity"],
      answer:
        "Yes — Sammy is available for freelance projects, data science opportunities, and creative collaborations. Head to the Contact section to send a message directly, or reach out on WhatsApp/email below.",
    },
    {
      id: "contact",
      keywords: ["contact", "email", "phone", "whatsapp", "reach", "get in touch", "message"],
      answer:
        "You can reach Sammy at <a href='mailto:samueltoluwani169@gmail.com'>samueltoluwani169@gmail.com</a>, on WhatsApp at <a href='https://wa.me/2348089088952' target='_blank' rel='noopener'>+234 808 908 8952</a>, or through the contact form in the Contact section.",
    },
    {
      id: "github",
      keywords: ["github", "code", "repo", "repository", "source code"],
      answer:
        "Sammy's GitHub is <a href='https://github.com/sammy001-cmd' target='_blank' rel='noopener'>github.com/sammy001-cmd</a> — most projects on this site link straight to their repos or live demos.",
    },
    {
      id: "linkedin",
      keywords: ["linkedin"],
      answer:
        "Here's Sammy's LinkedIn: <a href='https://linkedin.com/in/oladipupo-samuel-2b44b737b' target='_blank' rel='noopener'>linkedin.com/in/oladipupo-samuel-2b44b737b</a>",
    },
    {
      id: "location",
      keywords: ["location", "where", "based", "country", "live"],
      answer: "Sammy is based in Nigeria 🇳🇬 and works with clients remotely.",
    },
    {
      id: "design",
      keywords: ["design", "graphics", "branding", "graphic design", "illustration", "visual"],
      answer:
        "Sammy also does graphics design — branding, poster/flyer layouts, and digital illustration. Check the Design filter in the Projects section for examples.",
    },
    {
      id: "thanks",
      keywords: ["thank", "thanks", "appreciate", "cool", "nice", "great"],
      answer: "You're welcome! Anything else you'd like to know about Sammy's work?",
    },
  ];

  const QUICK_REPLIES = [
    "What is MyNaijaDiet?",
    "What are sammy skills?",
    "How can I contact sammy?",
    "is sammy available for hire?",
  ];

  const FALLBACK =
    "I'm not totally sure about that one — but you can ask me about Sammy's projects (like MyNaijaDiet or SentiScope AI), his skills, or how to contact him. Or reach him directly via the Contact section!";

  // ── MATCHING ────────────────────────────────────
  function normalize(str) {
    return str.toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function scoreEntry(input, entry) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (input.includes(kw)) {
        score += kw.split(" ").length; // multi-word matches score higher
      }
    }
    return score;
  }

  function getAnswer(rawInput) {
    const input = normalize(rawInput);
    let best = null;
    let bestScore = 0;
    for (const entry of KB) {
      const s = scoreEntry(input, entry);
      if (s > bestScore) {
        bestScore = s;
        best = entry;
      }
    }
    return best && bestScore > 0 ? best.answer : FALLBACK;
  }

  // ── UI WIRING ───────────────────────────────────
  document.addEventListener("DOMContentLoaded", function () {
    const widget = document.getElementById("chatWidget");
    const toggle = document.getElementById("chatToggle");
    const closeBtn = document.getElementById("chatClose");
    const messages = document.getElementById("chatMessages");
    const form = document.getElementById("chatForm");
    const input = document.getElementById("chatInput");
    const quickRepliesEl = document.getElementById("chatQuickReplies");

    if (!widget) return;

    let greeted = false;

    function addMessage(text, sender) {
      const el = document.createElement("div");
      el.className = "chat-msg " + sender;
      el.innerHTML = text;
      messages.appendChild(el);
      messages.scrollTop = messages.scrollHeight;
    }

    function showTyping() {
      const el = document.createElement("div");
      el.className = "chat-typing";
      el.id = "chatTypingIndicator";
      el.innerHTML = "<span></span><span></span><span></span>";
      messages.appendChild(el);
      messages.scrollTop = messages.scrollHeight;
    }

    function hideTyping() {
      const el = document.getElementById("chatTypingIndicator");
      if (el) el.remove();
    }

    function renderQuickReplies() {
      quickRepliesEl.innerHTML = "";
      QUICK_REPLIES.forEach(function (q) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chat-chip";
        chip.textContent = q;
        chip.addEventListener("click", function () {
          handleUserMessage(q);
        });
        quickRepliesEl.appendChild(chip);
      });
    }

    function handleUserMessage(text) {
      if (!text.trim()) return;
      addMessage(escapeHtml(text), "user");
      input.value = "";
      showTyping();
      const delay = 450 + Math.random() * 400;
      setTimeout(function () {
        hideTyping();
        addMessage(getAnswer(text), "bot");
      }, delay);
    }

    function escapeHtml(str) {
      const div = document.createElement("div");
      div.textContent = str;
      return div.innerHTML;
    }

    function openChat() {
      widget.classList.add("open");
      if (!greeted) {
        greeted = true;
        showTyping();
        setTimeout(function () {
          hideTyping();
          addMessage(
            "Hi! I'm Sammy's assistant 🤖 I know all about his projects, skills, and how to reach him. What would you like to know?",
            "bot"
          );
          renderQuickReplies();
        }, 500);
      }
      setTimeout(function () { input.focus(); }, 300);
    }

    function closeChat() {
      widget.classList.remove("open");
    }

    toggle.addEventListener("click", function () {
      widget.classList.contains("open") ? closeChat() : openChat();
    });
    closeBtn.addEventListener("click", closeChat);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      handleUserMessage(input.value);
    });
  });
})();