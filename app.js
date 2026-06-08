// ==========================================
// 3-YEAR SALES DATASET & INTERACTIVE LOGIC
// ==========================================

// Raw Monthly Sales (Unit: Million KRW)
const monthlySalesData = {
    2023: [389583, 526481, 564817, 633420, 515679, 536865, 630912, 498368, 519208, 517389, 483933, 684077],
    2024: [523706, 394679, 656634, 501990, 527019, 657831, 541986, 607474, 489841, 513759, 539705, 559253],
    2025: [551356, 425273, 625285, 505894, 576846, 571117, 508183, 634110, 521249, 418002, 585118, 501521],
    2026: [623599, 431915, 599964] // 1st Quarter Actuals
};

// Raw Average Sales Per Race (Unit: 10,000 KRW)
const raceDaySalesData = {
    2023: [7214, 9750, 10460, 11730, 9550, 9942, 11471, 9229, 9615, 9581, 8962, 12438],
    2024: [9698, 7176, 12160, 9296, 9760, 12182, 10037, 11250, 9071, 9514, 9995, 10357],
    2025: [10025, 7875, 11369, 9368, 10488, 10576, 9411, 11743, 9653, 7600, 10836, 9463],
    2026: [11766, 8149, 11320]
};

// 2026 Forecast Weights & Base (Unit: Trillion KRW)
const baseForecast2026 = [1.6555, 1.7866, 1.7598, 1.7070]; // 1Q(Actual), 2Q, 3Q, 4Q
const seasonalWeights = [0.240, 0.259, 0.255, 0.247];

// Chart Instances
let dbQuarterChart = null;
let simSeasonalityChart = null;
let effBarChart = null;
let channelShareChart = null;
let trackerGaugeChart = null;

// Global Tab switcher
window.switchTab = function(tabId) {
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    document.getElementById(tabId).classList.add('active');
    
    // Find matching button
    const btn = Array.from(document.querySelectorAll('.tab-btn')).find(b => b.getAttribute('onclick').includes(tabId));
    if (btn) btn.classList.add('active');

    // Trigger chart renders for specific tabs
    setTimeout(() => {
        if (tabId === 'dashboard') initDashboardCharts();
        if (tabId === 'seasonality') initSeasonalityCharts();
        if (tabId === 'efficiency') {
            initEfficiencyCharts();
            renderEfficiencyTable();
        }
        if (tabId === 'channels') initChannelCharts();
        if (tabId === 'tracker') initTrackerCharts();
    }, 100);
};

// Helper for formatting large currency numbers
function formatTrillion(valInMillion) {
    return (valInMillion / 1000000).toFixed(4) + ' 조원';
}

function formatKoreanTrillion(won) {
    return (won / 1000000000000).toFixed(3) + ' 조원';
}

function formatKoreanEon(won) {
    return (won / 100000000).toLocaleString(undefined, {maximumFractionDigits: 0}) + ' 억원';
}

// ==========================================
// TOOL 1: 종합 대시보드
// ==========================================
function getQuarterlySum(year) {
    const data = monthlySalesData[year];
    if (!data) return [0, 0, 0, 0];
    
    const q1 = (data[0] || 0) + (data[1] || 0) + (data[2] || 0);
    const q2 = (data[3] || 0) + (data[4] || 0) + (data[5] || 0);
    const q3 = (data[6] || 0) + (data[7] || 0) + (data[8] || 0);
    const q4 = (data[9] || 0) + (data[10] || 0) + (data[11] || 0);
    return [q1 / 1000000, q2 / 1000000, q3 / 1000000, q4 / 1000000]; // In Trillion
}

function initDashboardCharts() {
    if (dbQuarterChart) dbQuarterChart.destroy();
    
    const ctx = document.getElementById('dbQuarterChart').getContext('2d');
    const selectVal = document.getElementById('dbYearSelect').value;
    
    let datasets = [];
    
    if (selectVal === 'all') {
        datasets = [
            {
                label: '2023년 실적',
                data: getQuarterlySum(2023),
                backgroundColor: 'rgba(100, 110, 120, 0.4)',
                borderColor: 'rgba(100, 110, 120, 0.8)',
                borderWidth: 1
            },
            {
                label: '2024년 실적',
                data: getQuarterlySum(2024),
                backgroundColor: 'rgba(127, 0, 255, 0.4)',
                borderColor: 'rgba(127, 0, 255, 0.8)',
                borderWidth: 1
            },
            {
                label: '2025년 실적',
                data: getQuarterlySum(2025),
                backgroundColor: 'rgba(79, 172, 254, 0.4)',
                borderColor: 'rgba(79, 172, 254, 0.8)',
                borderWidth: 1
            },
            {
                label: '2026년 추정',
                data: baseForecast2026,
                backgroundColor: 'rgba(0, 242, 254, 0.5)',
                borderColor: 'rgba(0, 242, 254, 1)',
                borderWidth: 2
            }
        ];
    } else {
        const year = parseInt(selectVal);
        let yearData = [];
        let label = '';
        let color = '';
        
        if (year === 2026) {
            yearData = baseForecast2026;
            label = '2026년 분기별 추정 (1Q 실적)';
            color = 'rgba(0, 242, 254, 0.6)';
        } else {
            yearData = getQuarterlySum(year);
            label = year + '년 분기별 실적';
            color = year === 2023 ? 'rgba(100, 110, 120, 0.6)' : (year === 2024 ? 'rgba(127, 0, 255, 0.6)' : 'rgba(79, 172, 254, 0.6)');
        }
        
        datasets = [{
            label: label,
            data: yearData,
            backgroundColor: color,
            borderColor: color.replace('0.6', '1'),
            borderWidth: 1
        }];
    }
    
    dbQuarterChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['1분기', '2분기', '3분기', '4분기'],
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#a3b8cc' } }
            },
            scales: {
                x: { ticks: { color: '#627b94' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { 
                    ticks: { color: '#627b94' }, 
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    title: { display: true, text: '매출액 (조원)', color: '#627b94' }
                }
            }
        }
    });
}

window.updateDashboardCharts = function() {
    initDashboardCharts();
};

// ==========================================
// TOOL 2: 계절성 시뮬레이터
// ==========================================
window.adjustHalfWeights = function(adjustedHalf) {
    const simH1 = document.getElementById('simH1Weight');
    const simH2 = document.getElementById('simH2Weight');
    
    if (adjustedHalf === 'H1') {
        simH2.value = 100 - parseInt(simH1.value);
    } else {
        simH1.value = 100 - parseInt(simH2.value);
    }
    
    document.getElementById('valH1Weight').innerText = parseFloat(simH1.value).toFixed(1) + '%';
    document.getElementById('valH2Weight').innerText = parseFloat(simH2.value).toFixed(1) + '%';
    
    runSeasonalitySimulation();
};

window.resetSeasonalitySim = function() {
    document.getElementById('simGrowthOffset').value = 0;
    document.getElementById('simH1Weight').value = 50;
    document.getElementById('simH2Weight').value = 50;
    
    document.getElementById('valGrowthOffset').innerText = '0%';
    document.getElementById('valH1Weight').innerText = '50.0%';
    document.getElementById('valH2Weight').innerText = '50.0%';
    
    runSeasonalitySimulation();
};

function runSeasonalitySimulation() {
    const growthOffset = parseFloat(document.getElementById('simGrowthOffset').value) / 100;
    const h1WeightRatio = parseFloat(document.getElementById('simH1Weight').value) / 50;
    const h2WeightRatio = parseFloat(document.getElementById('simH2Weight').value) / 50;
    
    document.getElementById('valGrowthOffset').innerText = (growthOffset >= 0 ? '+' : '') + (growthOffset * 100).toFixed(1) + '%';
    
    // 2026 Base Monthly Sales Forecast (calculated from seasonal weights * 2026 base annual 6.909 Trillion)
    const annualBase = 6909000; // Million KRW
    const simulatedAnnual = annualBase * (1 + growthOffset);
    
    // Base monthly distribution (averaging 23-25 monthly curves to get weight ratios)
    const baseWeights = [0.076, 0.069, 0.093, 0.084, 0.084, 0.090, 0.086, 0.090, 0.079, 0.075, 0.083, 0.091];
    
    // Distribute & apply half-year offsets
    let simMonthly = [];
    let sumWeights = 0;
    
    for (let m = 0; m < 12; m++) {
        let w = baseWeights[m];
        if (m < 6) { // H1
            w *= h1WeightRatio;
        } else { // H2
            w *= h2WeightRatio;
        }
        simMonthly.push(w);
        sumWeights += w;
    }
    
    // Normalize weights and calculate monthly simulated values
    const simValues = simMonthly.map((w, index) => {
        // For Q1 (Jan-Mar), display actual if offset is 0, or scale it
        if (index < 3 && growthOffset === 0 && h1WeightRatio === 1) {
            return monthlySalesData[2026][index];
        }
        return (w / sumWeights) * simulatedAnnual;
    });
    
    // Update summary UI
    const totalSim = simValues.reduce((a, b) => a + b, 0);
    document.getElementById('simEstimatedSales').innerText = formatTrillion(totalSim);
    
    const yoy = ((totalSim / 6423954) - 1) * 100;
    document.getElementById('simYoYRate').innerText = (yoy >= 0 ? '+' : '') + yoy.toFixed(2) + '%';
    
    // Update Chart
    updateSeasonalityChart(simValues);
}

function updateSeasonalityChart(simValues) {
    if (!simSeasonalityChart) return;
    
    simSeasonalityChart.data.datasets[3].data = simValues.map(v => v / 1000); // convert to Billion
    simSeasonalityChart.update();
}

function initSeasonalityCharts() {
    if (simSeasonalityChart) simSeasonalityChart.destroy();
    
    const ctx = document.getElementById('simSeasonalityChart').getContext('2d');
    
    // Prepare 23, 24, 25 monthly datasets in Billion
    const data2023 = monthlySalesData[2023].map(v => v / 1000);
    const data2024 = monthlySalesData[2024].map(v => v / 1000);
    const data2025 = monthlySalesData[2025].map(v => v / 1000);
    
    simSeasonalityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
            datasets: [
                {
                    label: '2023년 실적',
                    data: data2023,
                    borderColor: 'rgba(100, 110, 120, 0.4)',
                    backgroundColor: 'transparent',
                    borderWidth: 1.5,
                    borderDash: [5, 5],
                    tension: 0.3
                },
                {
                    label: '2024년 실적',
                    data: data2024,
                    borderColor: 'rgba(127, 0, 255, 0.4)',
                    backgroundColor: 'transparent',
                    borderWidth: 1.5,
                    borderDash: [5, 5],
                    tension: 0.3
                },
                {
                    label: '2025년 실적',
                    data: data2025,
                    borderColor: 'rgba(79, 172, 254, 0.5)',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    tension: 0.3
                },
                {
                    label: '2026년 시뮬레이션',
                    data: [], // Filled by simulation
                    borderColor: 'rgba(0, 242, 254, 1)',
                    backgroundColor: 'rgba(0, 242, 254, 0.05)',
                    fill: true,
                    borderWidth: 3,
                    pointBackgroundColor: 'rgba(0, 242, 254, 1)',
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#a3b8cc' } }
            },
            scales: {
                x: { ticks: { color: '#627b94' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { 
                    ticks: { color: '#627b94' }, 
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    title: { display: true, text: '월매출 (십억원)', color: '#627b94' }
                }
            }
        }
    });
    
    runSeasonalitySimulation();
}

// ==========================================
// TOOL 3: 경주당 효율 진단
// ==========================================
function initEfficiencyCharts() {
    if (effBarChart) effBarChart.destroy();
    
    const ctx = document.getElementById('effBarChart').getContext('2d');
    const selectVal = document.getElementById('effYearSelect').value;
    
    let labels = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
    let datasets = [];
    
    if (selectVal === 'all') {
        datasets = [
            {
                label: '2023년',
                data: raceDaySalesData[2023],
                borderColor: 'rgba(100, 110, 120, 0.6)',
                backgroundColor: 'transparent',
                borderWidth: 1.5,
                tension: 0.2
            },
            {
                label: '2024년',
                data: raceDaySalesData[2024],
                borderColor: 'rgba(127, 0, 255, 0.6)',
                backgroundColor: 'transparent',
                borderWidth: 1.5,
                tension: 0.2
            },
            {
                label: '2025년',
                data: raceDaySalesData[2025],
                borderColor: 'rgba(79, 172, 254, 0.6)',
                backgroundColor: 'transparent',
                borderWidth: 2,
                tension: 0.2
            },
            {
                label: '2026년 (1분기)',
                data: raceDaySalesData[2026],
                borderColor: 'rgba(0, 242, 254, 1)',
                backgroundColor: 'transparent',
                borderWidth: 3,
                pointRadius: 5,
                tension: 0.2
            }
        ];
    } else {
        const year = parseInt(selectVal);
        const data = raceDaySalesData[year];
        const color = year === 2026 ? 'rgba(0, 242, 254, 1)' : 'rgba(79, 172, 254, 0.8)';
        
        datasets = [{
            label: year + '년 경주당 매출액 (만원)',
            data: data,
            backgroundColor: color.replace('1', '0.2'),
            borderColor: color,
            borderWidth: 2,
            fill: true
        }];
        
        if (year === 2026) {
            labels = ['1월', '2월', '3월'];
        }
    }
    
    effBarChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#a3b8cc' } }
            },
            scales: {
                x: { ticks: { color: '#627b94' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { 
                    ticks: { color: '#627b94' }, 
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    title: { display: true, text: '경주당 매출 (만원)', color: '#627b94' },
                    min: 6000
                }
            }
        }
    });
}

window.updateEfficiencyCharts = function() {
    initEfficiencyCharts();
};

function renderEfficiencyTable() {
    const tbody = document.getElementById('efficiencyTableBody');
    tbody.innerHTML = '';
    
    const months = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
    
    for (let i = 0; i < 12; i++) {
        const val23 = raceDaySalesData[2023][i] ? raceDaySalesData[2023][i].toLocaleString() + '만' : '-';
        const val24 = raceDaySalesData[2024][i] ? raceDaySalesData[2024][i].toLocaleString() + '만' : '-';
        const val25 = raceDaySalesData[2025][i] ? raceDaySalesData[2025][i].toLocaleString() + '만' : '-';
        const val26 = raceDaySalesData[2026][i] ? raceDaySalesData[2026][i].toLocaleString() + '만' : '-';
        
        // Diagnosis based on 2025 actual or 2026 actual if available
        const currentVal = raceDaySalesData[2026][i] || raceDaySalesData[2025][i];
        let badge = '';
        if (currentVal > 10500) {
            badge = '<span class="badge badge-high">최우수 (High)</span>';
        } else if (currentVal >= 9000) {
            badge = '<span class="badge badge-normal">보통 (Normal)</span>';
        } else {
            badge = '<span class="badge badge-low">낮음 (Low)</span>';
        }
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${months[i]}</strong></td>
            <td>${val23}</td>
            <td>${val24}</td>
            <td>${val25}</td>
            <td>${val26}</td>
            <td>${badge}</td>
        `;
        tbody.appendChild(tr);
    }
}

// ==========================================
// TOOL 4: 발매채널 시뮬레이터
// ==========================================
// Base volumes in 2025 (Unit: KRW)
const baseCashRev = 3292404099400;
const baseCardRev = 1759953729900;
const baseTicketRev = 1371596153600;
const baseTotalRev = baseCashRev + baseCardRev + baseTicketRev;

function initChannelCharts() {
    if (channelShareChart) channelShareChart.destroy();
    
    const ctx = document.getElementById('channelShareChart').getContext('2d');
    
    channelShareChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['현금(창구)', '전자카드', '전자마권(모바일)'],
            datasets: [{
                data: [51.25, 27.40, 21.35],
                backgroundColor: [
                    'rgba(255, 159, 67, 0.7)',  // Orange
                    'rgba(79, 172, 254, 0.7)',  // Light Blue
                    'rgba(0, 242, 254, 0.7)'    // Cyan
                ],
                borderColor: [
                    '#ff9f43', '#4facfe', '#00f2fe'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            cutout: '65%'
        }
    });
    
    runChannelSimulation();
}

window.runChannelSimulation = function() {
    const cashTransfer = parseFloat(document.getElementById('simCashTransfer').value) / 100;
    const cardTransfer = parseFloat(document.getElementById('simCardTransfer').value) / 100;
    
    document.getElementById('valCashTransfer').innerText = (cashTransfer * 100).toFixed(0) + '%';
    document.getElementById('valCardTransfer').innerText = (cardTransfer * 100).toFixed(0) + '%';
    
    // Calculating transition
    // Cash converted
    const cashConverted = baseCashRev * cashTransfer;
    const remainingCash = baseCashRev - cashConverted;
    
    // Card converted
    const cardConverted = baseCardRev * cardTransfer;
    const remainingCard = baseCardRev - cardConverted;
    
    // Synergy coefficient: Electronic ticket average ticket size is 15% larger
    const SYNERGY_COEFF = 1.15;
    const newTicketRev = baseTicketRev + (cashConverted + cardConverted) * SYNERGY_COEFF;
    
    const newTotalRev = remainingCash + remainingCard + newTicketRev;
    const revenueGained = newTotalRev - baseTotalRev;
    
    // Update Chart
    if (channelShareChart) {
        const cashPct = (remainingCash / newTotalRev) * 100;
        const cardPct = (remainingCard / newTotalRev) * 100;
        const ticketPct = (newTicketRev / newTotalRev) * 100;
        
        channelShareChart.data.datasets[0].data = [cashPct, cardPct, ticketPct];
        channelShareChart.update();
        
        // Update labels
        document.getElementById('shareCashVal').innerText = cashPct.toFixed(1) + '%';
        document.getElementById('shareCardVal').innerText = cardPct.toFixed(1) + '%';
        document.getElementById('shareTicketVal').innerText = ticketPct.toFixed(1) + '%';
        document.getElementById('totalSimRevVal').innerText = formatKoreanTrillion(newTotalRev);
        document.getElementById('simChannelRevenueGained').innerText = '+' + formatKoreanEon(revenueGained);
    }
};

// ==========================================
// TOOL 5: 목표 달성률 추적
// ==========================================
function initTrackerCharts() {
    if (trackerGaugeChart) trackerGaugeChart.destroy();
    
    const ctx = document.getElementById('trackerGaugeChart').getContext('2d');
    
    trackerGaugeChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['1분기 실적', '달성 필요액', '미달성'],
            datasets: [{
                data: [1.6555, 5.2445, 0],
                backgroundColor: [
                    'rgba(57, 255, 20, 0.7)',   // Green (Actual)
                    'rgba(0, 242, 254, 0.6)',   // Cyan (Needed)
                    'rgba(255, 255, 255, 0.05)' // Gray
                ],
                borderColor: [
                    '#39ff14', '#00f2fe', 'rgba(255,255,255,0.1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            rotation: -90,
            circumference: 180,
            cutout: '70%'
        }
    });
    
    runTrackerCalculation();
}

window.runTrackerCalculation = function() {
    const targetVal = parseFloat(document.getElementById('targetSalesInput').value); // in Trillion
    const actualQ1 = 1.6555; // in Trillion
    
    const remainingReq = Math.max(0, targetVal - actualQ1);
    
    // Remaining actuals of 2025: Q2-Q4
    // 2025 total = 6.4239 Trillion, Q1 = 1.6019 Trillion
    // Q2-Q4 = 4.8220 Trillion
    const lastYearRemaining = 4.8220;
    
    // Required YoY growth rate for Q2-Q4
    const reqGrowthRate = ((remainingReq / lastYearRemaining) - 1) * 100;
    
    // Update Text UI
    document.getElementById('trackerReqRemaining').innerText = remainingReq.toFixed(4) + ' 조원';
    document.getElementById('trackerReqGrowth').innerText = (reqGrowthRate >= 0 ? '+' : '') + reqGrowthRate.toFixed(2) + '%';
    
    // Badge & advice evaluation
    const badge = document.getElementById('trackerStatusBadge');
    const advice = document.getElementById('trackerStatusDetails');
    
    if (reqGrowthRate < 3.0) {
        badge.innerText = '안정적 (ON TRACK)';
        badge.className = 'tracker-status-val on-track';
        advice.innerHTML = '🎯 <strong>진단:</strong> 목표 달성 가능성이 대단히 높습니다. 1분기 매출 호조 흐름이 좋으므로 현 수준의 마케팅 전략 유지만으로도 충분히 목표 달성이 가능합니다.';
    } else if (reqGrowthRate <= 8.0) {
        badge.innerText = '주의 (MILD WARNING)';
        badge.className = 'tracker-status-val warning';
        advice.innerHTML = '⚠️ <strong>진단:</strong> 달성 가능한 목표이지만 주의가 필요합니다. 남은 분기 전년비 평균 3~8%의 성장이 필요한 상태이므로, 야간경마 프로모션 및 모객 활동 강화를 추천합니다.';
    } else {
        badge.innerText = '위험 (BEHIND / HIGH RISK)';
        badge.className = 'tracker-status-val behind';
        advice.innerHTML = '🚨 <strong>진단:</strong> 목표 달성이 불투명한 고위험 상태입니다. 전년비 8% 이상의 고성장이 요구되므로, 모바일 전자마권 특별 할인 캐시백 이벤트 및 대형 프로모션을 조속히 확대 집행해야 합니다.';
    }
    
    // Update Chart
    if (trackerGaugeChart) {
        trackerGaugeChart.data.datasets[0].data = [actualQ1, remainingReq, 0];
        trackerGaugeChart.update();
    }
};

// ==========================================
// INITIALIZATION ON LOAD
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Start with default dashboard tab
    switchTab('dashboard');
});
