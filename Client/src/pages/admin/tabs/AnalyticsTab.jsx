import React, { useEffect, useRef, useState } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  LineController,
  LineElement,
  PointElement,
} from 'chart.js';
import {
  ShoppingBag,
  IndianRupee,
  Calendar,
  CalendarDays,
  CalendarRange,
  Award,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import API_BASE_URL, { authFetch } from '@/config/api';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  LineController,
  LineElement,
  PointElement
);

const AnalyticsTab = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const barRef = useRef(null);
  const lineRef = useRef(null);
  const barChart = useRef(null);
  const lineChart = useRef(null);

  useEffect(() => {
    authFetch(`${API_BASE_URL}/api/admin/stats`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Analytics fetch error:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!stats) return;

    if (barChart.current) {
      barChart.current.destroy();
      barChart.current = null;
    }
    if (lineChart.current) {
      lineChart.current.destroy();
      lineChart.current = null;
    }

    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--color-accent').trim() || '#8c3b1c';
    const rule = styles.getPropertyValue('--color-rule').trim() || '#e4ddd2';
    const muted = styles.getPropertyValue('--color-muted').trim() || '#75685b';

    if (barRef.current && stats.topItems?.length > 0) {
      const labels = stats.topItems.map((i) => i.name);
      const data = stats.topItems.map((i) => i.count);
      barChart.current = new Chart(barRef.current, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Units sold',
              data,
              backgroundColor: accent,
              borderColor: accent,
              borderWidth: 0,
              borderRadius: 2,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: muted } },
            y: { beginAtZero: true, grid: { color: rule }, ticks: { precision: 0, color: muted } },
          },
        },
      });
    }

    if (lineRef.current && stats.revenueByDay && Object.keys(stats.revenueByDay).length > 0) {
      const sortedDays = Object.keys(stats.revenueByDay).sort();
      const revData = sortedDays.map((d) => stats.revenueByDay[d]);
      lineChart.current = new Chart(lineRef.current, {
        type: 'line',
        data: {
          labels: sortedDays,
          datasets: [
            {
              label: 'Revenue (₹)',
              data: revData,
              borderColor: accent,
              backgroundColor: 'rgba(140, 59, 28, 0.08)',
              fill: true,
              tension: 0.3,
              pointRadius: 3,
              pointBackgroundColor: accent,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: muted } },
            y: { beginAtZero: true, grid: { color: rule }, ticks: { color: muted } },
          },
        },
      });
    }
  }, [stats]);

  if (loading) return <div className="admin-loading">Loading analytics…</div>;
  if (error) {
    return (
      <div className="admin-empty">
        <AlertTriangle className="h-6 w-6 text-status-danger" />
        <span>Could not load analytics: {error}</span>
      </div>
    );
  }

  return (
    <div>
      {/* Stat cards */}
      <div className="stat-grid">
        {[
          { Icon: ShoppingBag, label: 'Total orders', value: stats.totalOrders ?? 0 },
          {
            Icon: IndianRupee,
            label: 'Total revenue',
            value: `₹${(stats.totalRevenue ?? 0).toLocaleString('en-IN')}`,
          },
          { Icon: Calendar, label: 'Today', value: stats.todayOrders ?? 0 },
          { Icon: CalendarDays, label: 'This week', value: stats.weekOrders ?? 0 },
          { Icon: CalendarRange, label: 'This month', value: stats.monthOrders ?? 0 },
        ].map(({ Icon, label, value }) => (
          <div className="stat-card" key={label}>
            <div className="stat-head">
              <span className="stat-label">{label}</span>
              <Icon className="h-4 w-4 stat-icon" strokeWidth={1.75} />
            </div>
            <div className="stat-value">{value}</div>
          </div>
        ))}
      </div>

      {/* Top items chart */}
      <section className="section-card">
        <h2>
          <Award className="h-4 w-4" strokeWidth={1.75} />
          Top selling items
        </h2>
        {stats.topItems?.length > 0 ? (
          <div className="chart-wrap">
            <canvas ref={barRef} />
          </div>
        ) : (
          <div className="admin-empty">No order data yet.</div>
        )}
      </section>

      {/* Revenue trend */}
      <section className="section-card">
        <h2>
          <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
          Revenue trend (last 30 days)
        </h2>
        {stats.revenueByDay && Object.keys(stats.revenueByDay).length > 0 ? (
          <div className="chart-wrap">
            <canvas ref={lineRef} />
          </div>
        ) : (
          <div className="admin-empty">No revenue data yet.</div>
        )}
      </section>
    </div>
  );
};

export default AnalyticsTab;
