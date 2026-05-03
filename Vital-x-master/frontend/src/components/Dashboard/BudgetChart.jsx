import React, { useRef, useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { formatCurrency } from '../../utils/helpers';

ChartJS.register(ArcElement, Tooltip, Legend);

const BudgetChart = ({ totals, balance }) => {
    const chartRef = useRef(null);
    const [gradientData, setGradientData] = useState(null);

    useEffect(() => {
        const chart = chartRef.current;
        if (!chart) return;

        const ctx = chart.ctx;
        
        // Define gradients
        const gradBlue = ctx.createLinearGradient(0, 0, 0, 400);
        gradBlue.addColorStop(0, '#3b82f6');
        gradBlue.addColorStop(1, '#1d4ed8');

        const gradYellow = ctx.createLinearGradient(0, 0, 0, 400);
        gradYellow.addColorStop(0, '#fbbf24');
        gradYellow.addColorStop(1, '#d97706');

        const gradLightBlue = ctx.createLinearGradient(0, 0, 0, 400);
        gradLightBlue.addColorStop(0, '#60a5fa');
        gradLightBlue.addColorStop(1, '#2563eb');

        setGradientData([gradBlue, gradYellow, gradLightBlue]);
    }, []);

    const data = {
        labels: ['Income Remainder', 'Expenses', 'Savings'],
        datasets: [{
            data: [Math.max(0, balance), totals.expenses, totals.savings],
            backgroundColor: gradientData || ['#3b82f6', '#facc15', '#60a5fa'],
            borderWidth: 0,
            hoverOffset: 15,
            borderRadius: 12,
            spacing: 5
        }]
    };

    const options = {
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleFont: { family: 'Outfit', size: 14, weight: 'bold' },
                bodyFont: { family: 'Outfit', size: 13 },
                padding: 16,
                cornerRadius: 12,
                displayColors: true,
                boxPadding: 8,
                callbacks: {
                    label: (context) => ` ${context.label}: ${formatCurrency(context.raw)}`
                }
            }
        },
        cutout: '80%',
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            animateScale: true,
            animateRotate: true
        }
    };

    // Custom plugin for center text
    const plugins = [{
        id: 'centerText',
        beforeDraw: (chart) => {
            const { ctx, width, height } = chart;
            ctx.restore();
            
            // Label
            const fontSizeLabel = (height / 280).toFixed(2);
            ctx.font = `${fontSizeLabel}em Outfit`;
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            const labelText = 'Balance';
            const labelX = Math.round((width - ctx.measureText(labelText).width) / 2);
            const labelY = height / 2 - 15;
            ctx.fillText(labelText, labelX, labelY);

            // Amount
            const fontSizeAmount = (height / 140).toFixed(2);
            ctx.font = `bold ${fontSizeAmount}em Outfit`;
            ctx.fillStyle = '#fff';
            const amountText = formatCurrency(balance);
            const amountX = Math.round((width - ctx.measureText(amountText).width) / 2);
            const amountY = height / 2 + 15;
            ctx.fillText(amountText, amountX, amountY);

            ctx.save();
        }
    }];

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <div className="chart-glow"></div>
            <Doughnut ref={chartRef} data={data} options={options} plugins={plugins} />
        </div>
    );
};

export default BudgetChart;
