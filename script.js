(() => {
  // 공연 정보 설정 (일정·장소 변경 시 여기만 수정하면 됩니다)
  const CONCERT_CONFIG = {
    title: "동국대학교 밴드 마구만 공연",
    shareTitle: "동국대학교 밴드 마구만 공연 안내",
    startISO: "2027-01-24T18:00:00+09:00",
    endISO: "2027-01-24T20:00:00+09:00",
    showDateParts: { year: 2027, month: 1, day: 24 },
    address: "서울특별시 마포구 동교로 178 지하 1층 스튜디오 엔텐바흐",
    icsLocation: "스튜디오 엔텐바흐 (서울특별시 마포구 동교로 178 지하 1층)",
    icsDescription:
      "동국대학교 밴드 마구만 공연 (총 6팀 35명 출연)\\n관람 안내: 뚜껑이 있는 물병/음료 외 액체 및 음식물 반입 불가",
    icsFilename: "마구만_공연_20270124.ics",
    shareText:
      "동국대학교 밴드 마구만 공연 안내\n일시: 2027.01.24(일) 18:00~20:00\n장소: 홍대 스튜디오 엔텐바흐 (서울 마포구 동교로 178 지하 1층)"
  };

  const SHOW_START = new Date(CONCERT_CONFIG.startISO);
  const SHOW_END = new Date(CONCERT_CONFIG.endISO);

  // Toast 알림
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  // 실시간 카운트다운 및 D-Day 계산
  function initCountdown() {
    const cdDays = document.getElementById("cdDays");
    const cdHours = document.getElementById("cdHours");
    const cdMins = document.getElementById("cdMins");
    const cdSecs = document.getElementById("cdSecs");
    const ddayBadge = document.getElementById("ddayBadge");

    if (!cdDays || !cdHours || !cdMins || !cdSecs || !ddayBadge) return;

    const pad = (n) => String(n).padStart(2, "0");

    function updateCountdown() {
      const now = new Date();
      const diff = SHOW_START.getTime() - now.getTime();

      // KST 기준 날짜 차이 계산
      const kstNow = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Seoul" }));
      const todayStart = new Date(kstNow.getFullYear(), kstNow.getMonth(), kstNow.getDate());
      const { year, month, day } = CONCERT_CONFIG.showDateParts;
      const showDayStart = new Date(year, month - 1, day);
      const dayDiff = Math.round((showDayStart - todayStart) / (1000 * 60 * 60 * 24));

      if (now >= SHOW_START && now <= SHOW_END) {
        ddayBadge.textContent = "LIVE NOW";
        cdDays.textContent = "00";
        cdHours.textContent = "00";
        cdMins.textContent = "00";
        cdSecs.textContent = "00";
        return;
      }

      if (now > SHOW_END) {
        ddayBadge.textContent = "ENDED";
        cdDays.textContent = "00";
        cdHours.textContent = "00";
        cdMins.textContent = "00";
        cdSecs.textContent = "00";
        return;
      }

      ddayBadge.textContent = dayDiff === 0 ? "D-DAY" : `D-${dayDiff}`;

      const totalSecs = Math.max(0, Math.floor(diff / 1000));
      const days = Math.floor(totalSecs / 86400);
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;

      cdDays.textContent = pad(days);
      cdHours.textContent = pad(hours);
      cdMins.textContent = pad(mins);
      cdSecs.textContent = pad(secs);
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // 클립보드 복사 유틸
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    }
  }

  // 주소 복사 버튼
  function initCopyAddress() {
    const copyAddressBtn = document.getElementById("copyAddressBtn");
    if (!copyAddressBtn) return;

    copyAddressBtn.addEventListener("click", async () => {
      const copied = await copyToClipboard(CONCERT_CONFIG.address);
      showToast(copied ? "공연장 주소가 복사되었습니다." : "주소 복사에 실패했습니다.");
    });
  }

  // UTC 포맷 변환 (ICS용: YYYYMMDDTHHMMSSZ)
  function formatICSDateUTC(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return (
      date.getUTCFullYear() +
      pad(date.getUTCMonth() + 1) +
      pad(date.getUTCDate()) +
      "T" +
      pad(date.getUTCHours()) +
      pad(date.getUTCMinutes()) +
      pad(date.getUTCSeconds()) +
      "Z"
    );
  }

  // 캘린더(.ics) 일정 저장
  function downloadICS() {
    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Band Maguman//Concert Info//KO",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:maguman-live-20270124@dongguk",
      `DTSTAMP:${formatICSDateUTC(new Date())}`,
      `DTSTART:${formatICSDateUTC(SHOW_START)}`,
      `DTEND:${formatICSDateUTC(SHOW_END)}`,
      `SUMMARY:${CONCERT_CONFIG.title}`,
      `LOCATION:${CONCERT_CONFIG.icsLocation}`,
      `DESCRIPTION:${CONCERT_CONFIG.icsDescription}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = CONCERT_CONFIG.icsFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("캘린더 일정 파일(.ics)을 저장했습니다.");
  }

  function initCalendarButtons() {
    const heroBtn = document.getElementById("heroCalendarBtn");
    const navBtn = document.getElementById("navCalendarBtn");
    if (heroBtn) heroBtn.addEventListener("click", downloadICS);
    if (navBtn) navBtn.addEventListener("click", downloadICS);
  }

  // 공연 안내 공유 버튼
  function initShareButton() {
    const shareBtn = document.getElementById("shareBtn");
    if (!shareBtn) return;

    shareBtn.addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: CONCERT_CONFIG.shareTitle,
            text: CONCERT_CONFIG.shareText,
            url: window.location.href
          });
          return;
        } catch {
          // 사용자가 공유 창을 닫은 경우 무시
        }
      }

      const copied = await copyToClipboard(`${CONCERT_CONFIG.shareText}\n${window.location.href}`);
      showToast(
        copied
          ? "공연 안내 문구가 복사되었습니다."
          : "링크 복사를 지원하지 않는 환경입니다."
      );
    });
  }

  // 스크롤 등장 애니메이션
  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("visible"));
    }
  }

  // 초기화
  initCountdown();
  initCopyAddress();
  initCalendarButtons();
  initShareButton();
  initScrollReveal();
})();
