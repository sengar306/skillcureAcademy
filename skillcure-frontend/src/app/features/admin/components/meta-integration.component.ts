import { Component, EventEmitter, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CrmApiService } from '../../../core/services/crm-api.service';
import { ToastService } from '../../../core/services/toast.service';
import { MetaConnectionTestResult, MetaSettings, WebhookLogItem } from '../../../shared/models/crm.models';

@Component({
  selector: 'app-meta-integration',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="meta-stack">
      @if (settings(); as s) {
        <!-- Status Overview Cards -->
        <div class="status-grid">
          <div class="stat-box">
            <span>Integration Status</span>
            <strong [class.ok]="s.enabled" [class.off]="!s.enabled">
              {{ s.enabled ? 'Active & Listening' : 'Paused' }}
            </strong>
            <small>Webhook: {{ s.webhookSubscribed ? 'Verified / Subscribed' : 'Pending Verification' }}</small>
          </div>
          <div class="stat-box">
            <span>Backend Secret Posture</span>
            <strong>{{ s.accessTokenConfigured && s.appSecretConfigured && s.verifyTokenConfigured ? 'Configured' : 'Incomplete' }}</strong>
            <small>Token: {{ s.maskedAccessToken || 'Not set in env' }}</small>
          </div>
          <div class="stat-box">
            <span>Last Successful Webhook</span>
            <strong>{{ s.lastWebhookAt ? (s.lastWebhookAt | date:'short') : 'Never' }}</strong>
            <small>Last lead: {{ s.lastLeadReceivedAt ? (s.lastLeadReceivedAt | date:'short') : 'None yet' }}</small>
          </div>
          <div class="stat-box">
            <span>API Connectivity</span>
            <strong>{{ connResult()?.connected ? 'Connected' : (connResult() ? 'Check Failed' : 'Not Tested') }}</strong>
            <small class="err-txt">{{ s.lastWebhookError || connResult()?.message || 'Run connectivity test' }}</small>
          </div>
        </div>

        <!-- Configuration Card -->
        <section class="panel-card">
          <div class="panel-head">
            <div>
              <h3>Meta Lead Ads Configuration (Facebook &amp; Instagram)</h3>
              <p class="sub">
                App Secret, Verify Token, and Page Access Token are stored securely in backend environment variables and are never exposed here.
              </p>
            </div>
            <div class="head-actions">
              <button type="button" class="btn-outline" (click)="testConnection()">Test Graph API</button>
              <button type="button" class="btn-gold" (click)="showSimModal.set(true)">Simulate Test Lead</button>
            </div>
          </div>

          <div class="webhook-url-bar">
            <span class="webhook-label"><strong>Meta Webhook URL:</strong> <code>{{ fullWebhookUrl(s.webhookEndpointPath) }}</code></span>
            <button type="button" class="mini-btn" (click)="copyWebhookUrl(s.webhookEndpointPath)">Copy URL</button>
          </div>

          <div class="webhook-url-bar">
            <span class="webhook-label"><strong>Simple Push API URL:</strong> <code>POST {{ fullWebhookUrl(s.pushEndpointPath) }}</code> <small>(Header: <code>X-API-Key</code>)</small></span>
            <button type="button" class="mini-btn" (click)="copyWebhookUrl(s.pushEndpointPath)">Copy URL</button>
          </div>

          <div class="env-pills">
            <span class="env-pill" [class.set]="s.pushApiKeyConfigured">META_PUSH_API_KEY: {{ s.pushApiKeyConfigured ? 'Set' : 'Missing' }}</span>
            <span class="env-pill" [class.set]="s.verifyTokenConfigured">META_VERIFY_TOKEN: {{ s.verifyTokenConfigured ? 'Set' : 'Missing' }}</span>
            <span class="env-pill" [class.set]="s.appSecretConfigured">META_APP_SECRET: {{ s.appSecretConfigured ? 'Set' : 'Missing' }}</span>
            <span class="env-pill" [class.set]="s.accessTokenConfigured">META_ACCESS_TOKEN: {{ s.accessTokenConfigured ? 'Set (' + s.maskedAccessToken + ')' : 'Missing' }}</span>
            <span class="env-pill set">Graph API: {{ s.graphApiVersion }}</span>
          </div>

          <form [formGroup]="settingsForm" (ngSubmit)="saveSettings()" class="cfg-grid">
            <label>
              <span>Facebook Page ID</span>
              <input type="text" formControlName="pageId" placeholder="e.g. 104598765432100" />
            </label>
            <label>
              <span>Facebook Page Name</span>
              <input type="text" formControlName="pageName" placeholder="SkillCure Academy Official" />
            </label>
            <label class="full-span">
              <span>Lead Form IDs (comma-separated)</span>
              <input type="text" formControlName="formIds" placeholder="e.g. 987654321012345, 987654321099999" />
            </label>

            <label class="chk-row">
              <input type="checkbox" formControlName="enabled" />
              <span>Enable incoming Meta webhook ingestion</span>
            </label>
            <label class="chk-row">
              <input type="checkbox" formControlName="roundRobinEnabled" />
              <span>Auto-assign new Meta leads via round-robin</span>
            </label>
            <label class="chk-row">
              <input type="checkbox" formControlName="webhookSubscribed" />
              <span>Mark Meta App webhook subscription active</span>
            </label>

            <div class="full-span save-row">
              <button type="submit" class="btn-navy" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Save Meta Settings' }}
              </button>
            </div>
          </form>
        </section>

        <!-- Webhook Logs -->
        <section class="panel-card">
          <div class="panel-head">
            <div>
              <h3>Recent Webhook Event Logs</h3>
              <p class="sub">Audit trail of incoming leadgen webhook events, duplicate checks, and retry attempts.</p>
            </div>
            <button type="button" class="btn-outline" (click)="loadAll()">Refresh Logs</button>
          </div>

          @if (logs().length === 0) {
            <div class="empty-box">No webhook events received yet.</div>
          } @else {
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Received</th>
                    <th>Meta Lead ID</th>
                    <th>Platform</th>
                    <th>Page / Form</th>
                    <th>Status</th>
                    <th>Retries</th>
                    <th>Error / Details</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (log of logs(); track log.id) {
                    <tr>
                      <td>{{ log.receivedAt | date:'short' }}</td>
                      <td class="mono">{{ log.metaLeadId || '—' }}</td>
                      <td>{{ log.platform || '—' }}</td>
                      <td class="mono">{{ log.pageId || '—' }} / {{ log.formId || '—' }}</td>
                      <td>
                        <span class="log-badge" [attr.data-status]="log.processingStatus">{{ log.processingStatus }}</span>
                      </td>
                      <td>{{ log.retryCount }}</td>
                      <td class="err-cell">{{ log.errorMessage || 'OK' }}</td>
                      <td>
                        @if (log.processingStatus === 'FAILED' && log.metaLeadId) {
                          <button type="button" class="mini-btn" (click)="retryLog(log.id)">Retry</button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      }
    </div>

    @if (showSimModal()) {
      <div class="modal-backdrop" (click)="showSimModal.set(false)"></div>
      <div class="modal-box" role="dialog" aria-label="Simulate Meta Lead">
        <div class="modal-head">
          <h3>Simulate Meta Lead Ads Event (QA / Dev)</h3>
          <button type="button" (click)="showSimModal.set(false)">✕</button>
        </div>
        <form [formGroup]="simForm" (ngSubmit)="submitSimulation()" class="sim-form">
          <label><span>Meta Lead ID *</span><input type="text" formControlName="metaLeadId" /></label>
          <label><span>Full Name *</span><input type="text" formControlName="fullName" /></label>
          <label><span>Phone *</span><input type="text" formControlName="phone" /></label>
          <label><span>Email</span><input type="email" formControlName="email" /></label>
          <label><span>Course Interest</span><input type="text" formControlName="courseInterest" /></label>
          <label>
            <span>Platform</span>
            <select formControlName="platform">
              <option value="FACEBOOK">Facebook</option>
              <option value="INSTAGRAM">Instagram</option>
            </select>
          </label>
          <label><span>Campaign Name</span><input type="text" formControlName="campaignName" /></label>
          <div class="modal-foot">
            <button type="button" class="btn-outline" (click)="showSimModal.set(false)">Cancel</button>
            <button type="submit" class="btn-navy">Send Test Lead</button>
          </div>
        </form>
      </div>
    }
  `,
  styles: [`
    .meta-stack { display: grid; gap: 18px; }
    .status-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
    }
    .stat-box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 18px 20px;
      display: grid;
      gap: 5px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .stat-box:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 24px -12px rgba(15, 23, 42, 0.14);
    }
    .stat-box span {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
    }
    .stat-box strong { font-size: 1.12rem; color: #0f172a; }
    .stat-box strong.ok { color: #15803d; }
    .stat-box strong.off { color: #b91c1c; }
    .stat-box small { font-size: 0.78rem; color: #475569; }
    .err-txt { color: #b91c1c !important; word-break: break-word; }
    .panel-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 22px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .panel-head h3 { margin: 0 0 4px; color: #0f172a; font-size: 1.08rem; }
    .sub { margin: 0; color: #64748b; font-size: 0.85rem; max-width: 680px; }
    .head-actions { display: flex; gap: 10px; }
    .webhook-url-bar {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 11px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: 0.84rem;
      margin-bottom: 14px;
      flex-wrap: wrap;
    }
    .webhook-label {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .webhook-label code {
      background: #eff6ff;
      color: #1d4ed8;
      padding: 3px 9px;
      border-radius: 6px;
      font-family: ui-monospace, monospace;
      font-size: 0.8rem;
    }
    .env-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
    .env-pill {
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 700;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #b91c1c;
    }
    .env-pill.set {
      background: #f0fdf4;
      border-color: #bbf7d0;
      color: #15803d;
    }
    .cfg-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
    }
    .cfg-grid label { display: grid; gap: 5px; font-size: 0.8rem; font-weight: 700; color: #334155; }
    .cfg-grid input[type="text"] {
      padding: 10px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      font-family: inherit;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .cfg-grid input[type="text"]:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }
    .chk-row {
      display: flex !important;
      align-items: center;
      gap: 8px !important;
      font-weight: 600 !important;
      cursor: pointer;
    }
    .full-span { grid-column: 1 / -1; }
    .save-row { display: flex; justify-content: flex-end; }
    .btn-navy, .btn-gold, .btn-outline, .mini-btn {
      padding: 9px 15px;
      border-radius: 9px;
      font-family: inherit;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.12s ease, filter 0.12s ease;
    }
    .btn-navy:hover, .btn-gold:hover, .btn-outline:hover, .mini-btn:hover { filter: brightness(0.97); }
    .btn-navy { background: #0f172a; color: #fff; border: 1px solid #0f172a; }
    .btn-gold { background: linear-gradient(135deg, #f59e0b, #d97706); color: #091830; border: 1px solid #d97706; }
    .btn-outline { background: #fff; color: #0f172a; border: 1px solid #cbd5e1; }
    .mini-btn { padding: 6px 12px; background: #fff; border: 1px solid #cbd5e1; color: #0f172a; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.82rem; }
    th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid #f1ede4; }
    th { font-size: 0.72rem; text-transform: uppercase; color: #64748b; }
    .mono { font-family: ui-monospace, monospace; font-size: 0.78rem; }
    .err-cell { max-width: 240px; white-space: normal; color: #475569; }
    .log-badge {
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 0.71rem;
      font-weight: 700;
      background: #f1f5f9;
    }
    .log-badge[data-status='PROCESSED'] { background: #dcfce7; color: #166534; }
    .log-badge[data-status='FAILED'] { background: #fee2e2; color: #991b1b; }
    .log-badge[data-status='DUPLICATE'] { background: #fef3c7; color: #92400e; }
    .empty-box { padding: 30px; text-align: center; color: #64748b; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(11, 31, 58, 0.45); z-index: 980; }
    .modal-box {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: min(440px, 92vw);
      background: #fff;
      border: 1px solid #e5e1d8;
      border-radius: 10px;
      padding: 20px;
      z-index: 990;
    }
    .modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .modal-head h3 { margin: 0; color: #0b1f3a; }
    .modal-head button { background: none; border: none; font-size: 1.1rem; cursor: pointer; }
    .sim-form { display: grid; gap: 9px; }
    .sim-form label { display: grid; gap: 3px; font-size: 0.79rem; font-weight: 700; color: #334155; }
    .sim-form input, .sim-form select { padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 6px; }
    .modal-foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 6px; }
    @media (max-width: 1020px) { .status-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 640px) { .status-grid, .cfg-grid { grid-template-columns: 1fr; } }
  `]
})
export class MetaIntegrationComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly crmApi = inject(CrmApiService);
  private readonly toast = inject(ToastService);

  @Output() leadSimulated = new EventEmitter<void>();

  readonly settings = signal<MetaSettings | null>(null);
  readonly logs = signal<WebhookLogItem[]>([]);
  readonly connResult = signal<MetaConnectionTestResult | null>(null);
  readonly saving = signal(false);
  readonly showSimModal = signal(false);

  readonly settingsForm = this.fb.nonNullable.group({
    enabled: [true],
    pageId: [''],
    pageName: [''],
    formIds: [''],
    webhookSubscribed: [false],
    roundRobinEnabled: [true]
  });

  readonly simForm = this.fb.nonNullable.group({
    metaLeadId: [`meta_test_${Date.now()}`, Validators.required],
    fullName: ['Priya Sharma', Validators.required],
    phone: ['+919876543219', Validators.required],
    email: ['priya.meta@example.com'],
    courseInterest: ['Data Analytics'],
    platform: ['INSTAGRAM'],
    campaignName: ['Noida_Data_Analytics_Dec']
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.crmApi.getMetaSettings().subscribe({
      next: (s) => {
        this.settings.set(s);
        this.settingsForm.patchValue({
          enabled: s.enabled,
          pageId: s.pageId ?? '',
          pageName: s.pageName ?? '',
          formIds: s.formIds ?? '',
          webhookSubscribed: s.webhookSubscribed,
          roundRobinEnabled: s.roundRobinEnabled
        });
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to load Meta settings.')
    });
    this.crmApi.listWebhookLogs().subscribe({
      next: (l) => this.logs.set(l),
      error: () => {}
    });
  }

  saveSettings(): void {
    this.saving.set(true);
    const v = this.settingsForm.getRawValue();
    this.crmApi.updateMetaSettings(v).subscribe({
      next: (s) => {
        this.saving.set(false);
        this.settings.set(s);
        this.toast.success('Meta integration settings updated.');
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message || 'Failed to update Meta settings.');
      }
    });
  }

  testConnection(): void {
    const pageId = this.settingsForm.controls.pageId.value.trim() || undefined;
    this.crmApi.testMetaConnection(pageId).subscribe({
      next: (res) => {
        this.connResult.set(res);
        if (res.connected) this.toast.success(res.message);
        else this.toast.error(res.message);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Connectivity test failed.')
    });
  }

  retryLog(logId: number): void {
    this.crmApi.retryWebhookLog(logId).subscribe({
      next: (updated) => {
        this.toast.info(`Retry status: ${updated.processingStatus}`);
        this.loadAll();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Retry failed.')
    });
  }

  submitSimulation(): void {
    if (this.simForm.invalid) return;
    const v = this.simForm.getRawValue();
    this.crmApi
      .simulateMetaLead({
        metaLeadId: v.metaLeadId.trim(),
        fullName: v.fullName.trim(),
        phone: v.phone.trim(),
        email: v.email.trim() || undefined,
        courseInterest: v.courseInterest.trim() || undefined,
        platform: v.platform,
        campaignName: v.campaignName.trim() || undefined
      })
      .subscribe({
        next: (lead) => {
          this.showSimModal.set(false);
          this.simForm.patchValue({ metaLeadId: `meta_test_${Date.now()}` });
          this.toast.success(`Simulated Meta lead #${lead.id} (${lead.platform}) created.`);
          this.loadAll();
          this.leadSimulated.emit();
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to simulate lead.')
      });
  }

  fullWebhookUrl(path: string): string {
    if (typeof window === 'undefined') return path;
    return `${window.location.origin}${path}`;
  }

  copyWebhookUrl(path: string): void {
    const url = this.fullWebhookUrl(path);
    navigator.clipboard?.writeText(url).then(
      () => this.toast.success('Webhook URL copied to clipboard.'),
      () => this.toast.info(url)
    );
  }
}
