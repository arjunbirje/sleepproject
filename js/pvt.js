(function () {
  const TOTAL_TRIALS = 20;
  const MIN_WAIT = 1500;   // ms
  const MAX_WAIT = 5000;   // ms

  const target = document.getElementById("target");
  const stage = document.getElementById("stage");
  const stageMsg = document.getElementById("stageMsg");
  const statusText = document.getElementById("statusText");
  const trialCountEl = document.getElementById("trialCount");
  const meanRtEl = document.getElementById("meanRt");
  const lapseCountEl = document.getElementById("lapseCount");
  const falseStartsEl = document.getElementById("falseStarts");
  const startBtn = document.getElementById("startBtn");
  const doneCard = document.getElementById("doneCard");
  const pidBadgeFooter = document.getElementById("pidBadgeFooter");

  let running = false;
  let waitingForStimulus = false;
  let stimulusShownAt = 0;
  let trial = 0;
  let times = [];
  let falseStarts = 0;
  let timer = null;

  document.addEventListener("DOMContentLoaded", function () {
    pidBadgeFooter.textContent = WakeFast.currentPid()
      ? `Participant ${WakeFast.currentPid()}`
      : "Not registered";
  });

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function updateReadout() {
    trialCountEl.textContent = trial;
    if (times.length) {
      const mean = times.reduce((a, b) => a + b, 0) / times.length;
      meanRtEl.textContent = mean.toFixed(0);
      lapseCountEl.textContent = times.filter((t) => t > 500).length;
    }
    falseStartsEl.textContent = falseStarts;
  }

  function scheduleNextStimulus() {
    waitingForStimulus = false;
    target.classList.remove("live");
    stageMsg.textContent = "Wait for it…";
    statusText.textContent = "WAITING";
    const wait = rand(MIN_WAIT, MAX_WAIT);
    timer = setTimeout(showStimulus, wait);
  }

  function showStimulus() {
    waitingForStimulus = true;
    stimulusShownAt = performance.now();
    target.classList.add("live");
    stageMsg.textContent = "Click now!";
    statusText.textContent = "GO";
  }

  function finish() {
    running = false;
    statusText.textContent = "DONE";
    stageMsg.textContent = "Test complete — result downloaded below.";
    target.classList.remove("live");

    const mean = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    const lapses = times.filter((t) => t > 500).length;
    const pid = WakeFast.currentPid() || "unknown";

    const record = {
      form: "pvt",
      participant_id: pid,
      trials: times.length,
      mean_rt_ms: Math.round(mean * 10) / 10,
      lapses: lapses,
      false_starts: falseStarts,
      raw_times_ms: times.map((t) => Math.round(t * 10) / 10),
      submitted_at: WakeFast.nowIso(),
    };
    WakeFast.downloadJSON(record, `${pid}_pvt_${Date.now()}.json`);
    doneCard.style.display = "block";
    WakeFast.showFlash(`Reaction time test saved — mean ${record.mean_rt_ms} ms, ${lapses} lapse(s).`, "success");
  }

  function handleStageClick() {
    if (!running) return;

    if (!waitingForStimulus) {
      falseStarts += 1;
      updateReadout();
      stageMsg.textContent = "Too soon — wait for amber.";
      return;
    }

    const rt = performance.now() - stimulusShownAt;
    times.push(rt);
    trial += 1;
    updateReadout();
    clearTimeout(timer);

    if (trial >= TOTAL_TRIALS) {
      finish();
    } else {
      scheduleNextStimulus();
    }
  }

  function start() {
    running = true;
    trial = 0;
    times = [];
    falseStarts = 0;
    updateReadout();
    startBtn.style.display = "none";
    doneCard.style.display = "none";
    scheduleNextStimulus();
  }

  startBtn.addEventListener("click", start);
  stage.addEventListener("click", handleStageClick);
})();
