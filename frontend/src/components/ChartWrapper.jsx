import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const defaultOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        font: {
          family: 'Outfit, sans-serif',
          size: 11
        },
        usePointStyle: true
      }
    }
  }
};

export const SalesTrendChart = ({ data, height = 250 }) => {
  const chartData = {
    labels: data.map(item => item.date),
    datasets: [
      {
        fill: true,
        label: 'Revenue (RWF)',
        data: data.map(item => item.revenue),
        borderColor: '#dd7236',
        backgroundColor: 'rgba(221, 114, 54, 0.1)',
        tension: 0.3,
        pointBackgroundColor: '#c55225',
        borderWidth: 2
      }
    ]
  };

  const options = {
    ...defaultOptions,
    scales: {
      y: {
        grid: { color: 'rgba(0,0,0,0.03)' },
        ticks: { font: { family: 'Outfit' } }
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Outfit' } }
      }
    }
  };

  return (
    <div style={{ height }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

export const CategoryPieChart = ({ data, height = 250 }) => {
  const chartData = {
    labels: data.map(item => item.name),
    datasets: [
      {
        data: data.map(item => item.value),
        backgroundColor: [
          '#dd7236',
          '#f5d5b7',
          '#a33b1e',
          '#ebdcd0',
          '#c55225',
          '#832e1d'
        ],
        borderWidth: 1
      }
    ]
  };

  return (
    <div style={{ height }} className="flex justify-center">
      <Doughnut data={chartData} options={defaultOptions} />
    </div>
  );
};

export const PopularProductsChart = ({ data, height = 250 }) => {
  const chartData = {
    labels: data.map(item => item.name),
    datasets: [
      {
        label: 'Quantity Sold',
        data: data.map(item => item.quantitySold),
        backgroundColor: '#e5935c',
        borderRadius: 6,
        borderWidth: 0
      }
    ]
  };

  const options = {
    ...defaultOptions,
    scales: {
      y: {
        grid: { color: 'rgba(0,0,0,0.03)' },
        ticks: { precision: 0, font: { family: 'Outfit' } }
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Outfit' } }
      }
    }
  };

  return (
    <div style={{ height }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};
