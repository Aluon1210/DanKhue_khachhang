import Link from "next/link";
import { useEffect, useState } from "react";
import { listConsultations } from "../tu-van-actions";
import { listAdminComments } from "../binh-luan-actions";
import { Icon, type IconName } from "./bieu-tuong";

type Activity = {
  id: number;
  group: "tu-van" | "binh-luan";
  name: string;
  date: number;
  pending: boolean;
  status: string;
};

const labels = { "tu-van": "Yêu cầu tư vấn", "binh-luan": "Bình luận" };
const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" });

function Metric({ label, value, icon }: { label: string; value: number; icon: IconName }) {
  return <article className="overview-metric">
    <span className="metric-icon"><Icon name={icon} size={22}/></span>
    <h2>{label}</h2><strong>{value.toLocaleString("vi-VN")}</strong>
  </article>;
}

export default function Overview({ token }: { token: string }) {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [days, setDays] = useState(30);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.all([listConsultations(token), listAdminComments(token)]).then(([requests, comments]) => {
      if (!active) return;
      const rows: Activity[] = requests.map(row => ({
        id: row.id, group: "tu-van", name: row.name, date: new Date(row.created_at).getTime(),
        pending: !row.viewed_at, status: row.viewed_at ? "Đã xem" : "Chưa xem",
      }));
      for (const row of comments) rows.push({
        id: row.id, group: "binh-luan", name: row.name, date: new Date(row.created_at).getTime(),
        pending: row.status === "pending", status: row.status === "pending" ? "Chờ duyệt" : row.status === "approved" ? "Đã duyệt" : "Đã ẩn",
      });
      setActivities(rows.sort((a, b) => b.date - a.date));
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [token, attempt]);

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  const visible = activities?.filter(row => !days || row.date >= start.getTime()) ?? [];
  const requests = visible.filter(row => row.group === "tu-van");
  const comments = visible.filter(row => row.group === "binh-luan");
  const tasks = [
    { href: "tu-van", label: "Yêu cầu tư vấn chưa xem", count: requests.filter(row => row.pending).length },
    { href: "binh-luan", label: "Bình luận chờ duyệt", count: comments.filter(row => row.pending).length },
  ];
  return <section className="overview">
    <header className="admin-top"><div><h1>Tổng quan vận hành</h1><p>Theo dõi yêu cầu từ khách hàng và hoạt động kiểm duyệt.</p></div>
      <label className="period-filter">Thời gian<select value={days} onChange={e => setDays(Number(e.target.value))}>
        <option value={7}>7 ngày qua</option><option value={30}>30 ngày qua</option><option value={0}>Tất cả bản ghi gần nhất</option>
      </select></label>
    </header>
    {error ? <div className="admin-error" role="alert">Không tải được dữ liệu tổng quan. <button type="button" onClick={() => { setError(false); setAttempt(n => n + 1); }}>Thử lại</button></div>
      : activities === null ? <p className="desk-loading" role="status">Đang tải dữ liệu tổng quan…</p> : <>
      <div className="overview-metrics">
        <Metric label="Yêu cầu tư vấn" value={requests.length} icon="chat"/>
        <Metric label="Tư vấn chưa xem" value={tasks[0].count} icon="orders"/>
        <Metric label="Bình luận sản phẩm" value={comments.length} icon="article"/>
        <Metric label="Bình luận chờ duyệt" value={tasks[1].count} icon="layers"/>
      </div>
      <div className="overview-panels">
        <section className="overview-panel"><h2>Phân bổ hoạt động</h2>
          {visible.length ? [requests, comments].map((group, i) => <div className="distribution" key={i}>
            <div>{i ? labels["binh-luan"] : labels["tu-van"]}<strong>{Math.round(group.length * 100 / visible.length)}%</strong></div>
            <progress max={visible.length} value={group.length} aria-label={i ? labels["binh-luan"] : labels["tu-van"]}/>
          </div>) : <p className="overview-empty">Chưa có hoạt động trong kỳ đã chọn.</p>}
        </section>
        <section className="overview-panel"><h2>Cần xử lý</h2>{tasks.map(task => <Link className="overview-task" href={"/quan-tri?muc=" + task.href} key={task.href}><span>{task.label}</span><strong>{task.count}</strong><span aria-hidden="true">→</span></Link>)}</section>
      </div>
      <section className="admin-list"><div className="banner-list-heading"><h2>Hoạt động gần đây</h2></div>
        {visible.length ? <div className="admin-table-wrap"><table><thead><tr><th>Khách hàng</th><th>Hoạt động</th><th>Trạng thái</th><th>Thời gian</th></tr></thead>
          <tbody>{visible.slice(0, 8).map(row => <tr key={row.group + row.id}><td>{row.name}</td><td><Link href={"/quan-tri?muc=" + row.group}>{labels[row.group]}</Link></td>
            <td><span className={"admin-status " + (row.pending ? "status-pending" : "status-neutral")}>{row.status}</span></td><td>{dateFormat.format(row.date)}</td></tr>)}</tbody>
        </table></div> : <p className="admin-empty">Chưa có hoạt động trong khoảng thời gian này.</p>}
      </section>
      <p className="overview-note">Thống kê từ tối đa 200 yêu cầu tư vấn và 300 bình luận gần nhất.</p>
    </>}
  </section>;
}
