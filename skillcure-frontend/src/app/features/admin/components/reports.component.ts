import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrmAnalytics } from '../../../shared/models/crm.models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (analytics; as a) {
      <div class="reports-grid">
        <!-- Leads By Date (14 Days) -->
        <section class="panel-card span-2">
          <h3>Leads by Date (Last 14 Days)</h3>
          <div class="bar-chart">
            @for (pt of a.leadsByDate; track pt.date) {
              <div class="bar-col">
                <span class="bar-val">{{ pt.count }}</span>
                <div class="bar-track">
                  <div class="bar-fill" [style.height.%]="barHeight(pt.count, maxDateCount(a))"></div>
                </div>
                <span class="bar-lbl">{{ pt.date.slice(5) }}</span>
              </div>
            }
          </div>
        </section>

        <!-- Facebook vs Instagram vs Website -->
        <section class="panel-card">
          <h3>Platform Breakdown (Facebook vs Instagram)</h3>
          @if (a.platformDistribution.length === 0) {
            <p class="empty-muted">No lead source data yet.</p>
          } @else {
            <div class="hbar-list">
              @for (item of a.platformDistribution; track item.label) {
                <div class="hbar-row">
                  <div class="hbar-top">
                    <strong>{{ item.label }}</strong>
                    <span>{{ item.count }} ({{ percent(item.count, a.totalLeads) }}%)</span>
                  </div>
                  <div class="hbar-track">
                    <div
                      class="hbar-fill"
                      [style.width.%]="percent(item.count, a.totalLeads)"
                      [attr.data-platform]="item.label"
                    ></div>
                  </div>
                </div>
              }
            </div>
          }
        </section>

        <!-- Lead Status Distribution -->
        <section class="panel-card">
          <h3>Lead Status Distribution</h3>
          @if (a.statusDistribution.length === 0) {
            <p class="empty-muted">No lead status data yet.</p>
          } @else {
            <div class="hbar-list">
              @for (st of a.statusDistribution; track st.label) {
                <div class="hbar-row">
                  <div class="hbar-top">
                    <strong>{{ st.label }}</strong>
                    <span>{{ st.count }} ({{ percent(st.count, a.totalLeads) }}%)</span>
                  </div>
                  <div class="hbar-track">
                    <div class="hbar-fill hbar-fill--gold" [style.width.%]="percent(st.count, a.totalLeads)"></div>
                  </div>
                </div>
              }
            </div>
          }
        </section>

        <!-- Campaign Performance -->
        <section class="panel-card span-2">
          <h3>Meta Campaign Performance</h3>
          @if (a.campaignPerformance.length === 0) {
            <p class="empty-muted">No campaign-attributed leads yet. Meta Lead Ads will appear here automatically.</p>
          } @else {
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Campaign</th>
                    <th>Platform</th>
                    <th>Total Leads</th>
                    <th>Interested</th>
                    <th>Converted</th>
                    <th>Conversion Rate</th>
                  </tr>
                </thead>
                <tbody>
                  @for (c of a.campaignPerformance; track c.campaignId + c.campaignName) {
                    <tr>
                      <td><strong>{{ c.campaignName }}</strong><br /><small>{{ c.campaignId }}</small></td>
                      <td>{{ c.platform }}</td>
                      <td>{{ c.totalLeads }}</td>
                      <td>{{ c.interestedLeads }}</td>
                      <td><strong>{{ c.convertedLeads }}</strong></td>
                      <td>{{ c.conversionRatePercent }}%</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>

        <!-- Staff-wise Conversion -->
        <section class="panel-card span-2">
          <h3>Staff-wise Lead Conversion</h3>
          @if (a.staffConversion.length === 0) {
            <p class="empty-muted">No staff assignment metrics yet.</p>
          } @else {
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Counsellor / Staff</th>
                    <th>Role</th>
                    <th>Assigned</th>
                    <th>Active Pipeline</th>
                    <th>Converted</th>
                    <th>Conversion Rate</th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of a.staffConversion; track s.staffId) {
                    <tr>
                      <td><strong>{{ s.staffName }}</strong></td>
                      <td>{{ s.role }}</td>
                      <td>{{ s.totalAssigned }}</td>
                      <td>{{ s.contactedOrInterested }}</td>
                      <td><strong>{{ s.converted }}</strong></td>
                      <td>{{ s.conversionRatePercent }}%</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      </div>
    }
  `,
  styles: [`
    .reports-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }
    .panel-card {
      background: #ffffff;
      border: 1px solid #e5e1d8;
      border-radius: 10px;
      padding: 20px;
    }
    .span-2 { grid-column: 1 / -1; }
    .panel-card h3 {
      margin: 0 0 14px;
      color: #0b1f3a;
      font-size: 1rem;
      border-bottom: 1px solid #f1ede4;
      padding-bottom: 8px;
    }
    .bar-chart {
      display: grid;
      grid-template-columns: repeat(14, 1fr);
      gap: 6px;
      align-items: end;
      height: 170px;
      padding-top: 12px;
    }
    .bar-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      height: 100%;
    }
    .bar-val { font-size: 0.7rem; font-weight: 700; color: #334155; }
    .bar-track {
      flex: 1;
      width: 100%;
      max-width: 24px;
      background: #faf8f3;
      border: 1px solid #e5e1d8;
      border-radius: 4px;
      display: flex;
      align-items: flex-end;
      overflow: hidden;
    }
    .bar-fill {
      width: 100%;
      background: #0b1f3a;
      min-height: 2px;
    }
    .bar-lbl { font-size: 0.66rem; color: #64748b; }
    .hbar-list { display: grid; gap: 11px; }
    .hbar-top {
      display: flex;
      justify-content: space-between;
      font-size: 0.82rem;
      margin-bottom: 4px;
    }
    .hbar-track {
      height: 9px;
      background: #f1ede4;
      border-radius: 999px;
      overflow: hidden;
    }
    .hbar-fill {
      height: 100%;
      background: #0b1f3a;
    }
    .hbar-fill[data-platform='FACEBOOK'] { background: #1d4ed8; }
    .hbar-fill[data-platform='INSTAGRAM'] { background: #be185d; }
    .hbar-fill--gold { background: #c59b27; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid #f1ede4; }
    th { font-size: 0.74rem; text-transform: uppercase; color: #64748b; }
    td small { color: #64748b; font-size: 0.74rem; }
    .empty-muted { color: #64748b; font-size: 0.85rem; margin: 0; }
    @media (max-width: 900px) {
      .reports-grid { grid-template-columns: 1fr; }
      .bar-chart { overflow-x: auto; }
    }
  `]
})
export class ReportsComponent {
  @Input() analytics: CrmAnalytics | null = null;

  maxDateCount(a: CrmAnalytics): number {
    return Math.max(1, ...a.leadsByDate.map((p) => p.count));
  }

  barHeight(val: number, max: number): number {
    return val === 0 ? 4 : Math.max(8, Math.round((val / max) * 100));
  }

  percent(part: number, total: number): number {
    if (!total) return 0;
    return Math.round((part / total) * 100);
  }
}
