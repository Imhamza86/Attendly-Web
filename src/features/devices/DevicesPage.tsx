import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Copy, KeyRound, Monitor, Plus, RefreshCw, RotateCw, ShieldAlert, X } from "lucide-react";
import { useAuth } from "../../lib/auth/AuthProvider";
import { can } from "../../lib/auth/permissions";
import { supabase } from "../../lib/supabase/client";
import "../records/records.css";
import "./devices.css";

type DeviceRow = {
  id: string;
  device_code: string;
  label: string;
  class_id: string | null;
  status: "active" | "revoked";
  credential_version: number;
  firmware_version: string | null;
  last_seen_at: string | null;
  created_at: string;
  classes: { name: string; division: string } | null;
};
type ClassOption = { id: string; name: string; division: string; status: string };
type OneTimeCredential = { deviceId: string; deviceCode: string; credential: string; credentialVersion: number };

function lastSeen(value: string | null): string {
  if (!value) return "Never connected";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function DevicesPage() {
  const { activeMembership } = useAuth();
  const role = activeMembership?.role;
  const institutionId = activeMembership?.institution_id;
  const canManage = can(role, "devices:manage") && (role === "owner" || role === "admin");
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [deviceCode, setDeviceCode] = useState("");
  const [label, setLabel] = useState("");
  const [classId, setClassId] = useState("");
  const [credential, setCredential] = useState<OneTimeCredential | null>(null);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [revokeReason, setRevokeReason] = useState("");

  const loadDevices = useCallback(async () => {
    if (!supabase || !institutionId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    const [deviceResult, classResult] = await Promise.all([
      supabase.from("devices")
        .select("id,device_code,label,class_id,status,credential_version,firmware_version,last_seen_at,created_at,classes(name,division)")
        .eq("institution_id", institutionId)
        .order("created_at", { ascending: false }),
      canManage
        ? supabase.from("classes").select("id,name,division,status").eq("institution_id", institutionId).order("name")
        : Promise.resolve({ data: [], error: null }),
    ]);
    if (deviceResult.error) {
      setError("Device records could not be loaded. Check your institution access and try again.");
      setDevices([]);
    } else {
      setDevices((deviceResult.data ?? []) as unknown as DeviceRow[]);
    }
    if (!classResult.error) setClasses((classResult.data ?? []) as ClassOption[]);
    setLoading(false);
  }, [institutionId, canManage]);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (!supabase || !institutionId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const [deviceResult, classResult] = await Promise.all([
        supabase.from("devices")
          .select("id,device_code,label,class_id,status,credential_version,firmware_version,last_seen_at,created_at,classes(name,division)")
          .eq("institution_id", institutionId)
          .order("created_at", { ascending: false }),
        canManage
          ? supabase.from("classes").select("id,name,division,status").eq("institution_id", institutionId).order("name")
          : Promise.resolve({ data: [], error: null }),
      ]);
      if (!alive) return;
      if (deviceResult.error) {
        setError("Device records could not be loaded. Check your institution access and try again.");
        setDevices([]);
      } else {
        setDevices((deviceResult.data ?? []) as unknown as DeviceRow[]);
      }
      if (!classResult.error) setClasses((classResult.data ?? []) as ClassOption[]);
      setLoading(false);
    };
    void run();
    return () => { alive = false; };
  }, [institutionId, canManage]);

  async function invokeAction(body: Record<string, unknown>) {
    if (!supabase) throw new Error("Device management is not configured.");
    const { data, error: invokeError } = await supabase.functions.invoke("manage-device", { body });
    if (invokeError) throw new Error("The device operation could not be completed. Check the connection and try again.");
    return data as Record<string, unknown>;
  }

  async function provision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!institutionId || !canManage) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await invokeAction({
        action: "provision",
        institutionId,
        deviceCode,
        label,
        classId: classId || null,
      });
      if (result.accepted !== true || typeof result.credential !== "string" || typeof result.deviceId !== "string") {
        throw new Error("Device provisioning was rejected. Check the device code and class.");
      }
      setCredential({
        deviceId: result.deviceId,
        deviceCode: deviceCode.trim().toUpperCase(),
        credential: result.credential,
        credentialVersion: Number(result.credentialVersion ?? 1),
      });
      setNotice("Device provisioned. Copy its credential now; it cannot be retrieved later.");
      setDeviceCode("");
      setLabel("");
      setClassId("");
      setShowForm(false);
      await loadDevices();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Device could not be provisioned.");
    } finally {
      setSaving(false);
    }
  }

  async function rotate(device: DeviceRow) {
    if (!institutionId || !canManage) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await invokeAction({ action: "rotate", institutionId, deviceId: device.id });
      if (result.accepted !== true || typeof result.credential !== "string") {
        throw new Error("Credential rotation was rejected.");
      }
      setCredential({
        deviceId: device.id,
        deviceCode: device.device_code,
        credential: result.credential,
        credentialVersion: Number(result.credentialVersion ?? device.credential_version + 1),
      });
      setNotice("The previous credential has been revoked. Copy the new credential now.");
      await loadDevices();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Credential could not be rotated.");
    } finally {
      setSaving(false);
    }
  }

  async function revoke(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!institutionId || !canManage || !revokeId) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await invokeAction({
        action: "revoke",
        institutionId,
        deviceId: revokeId,
        reason: revokeReason,
      });
      if (result.accepted !== true) throw new Error("Device revocation was rejected.");
      setNotice("Device access revoked. Its credential can no longer authenticate.");
      setRevokeId(null);
      setRevokeReason("");
      await loadDevices();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Device could not be revoked.");
    } finally {
      setSaving(false);
    }
  }

  async function copyCredential() {
    if (!credential) return;
    try {
      await navigator.clipboard.writeText(credential.credential);
      setNotice("One-time credential copied. Store it in the reader's secure configuration.");
    } catch {
      setError("Clipboard access was unavailable. Select and copy the credential manually.");
    }
  }

  if (!supabase) {
    return <section className="records-page devices-page">
      <div className="records-heading"><div><div className="eyebrow">DEVICE OPERATIONS</div><h1>Devices</h1><p>Register readers and manage their individual credentials.</p></div></div>
      <div className="records-notice">Connect the development Supabase environment to load real device records. No sample devices are shown here.</div>
    </section>;
  }

  return <section className="records-page devices-page">
    <div className="records-heading">
      <div><div className="eyebrow">DEVICE OPERATIONS</div><h1>Devices</h1><p>Register readers, assign their class and control access.</p></div>
      {canManage && <button className="button button-primary" onClick={() => setShowForm(value => !value)}><Plus size={16}/>{showForm ? "Close form" : "Provision device"}</button>}
    </div>

    {notice && <div className="records-notice" role="status">{notice}</div>}
    {error && <div className="records-error" role="alert">{error}</div>}

    {credential && <section className="device-secret-card" aria-labelledby="device-secret-title">
      <div className="device-secret-icon"><KeyRound size={18}/></div>
      <div className="device-secret-copy">
        <strong id="device-secret-title">One-time device credential</strong>
        <p>{credential.deviceCode} · version {credential.credentialVersion}. This is the only time the plaintext credential is shown.</p>
        <code>{credential.credential}</code>
      </div>
      <div className="device-secret-actions">
        <button className="button button-primary" onClick={() => void copyCredential()}><Copy size={15}/>Copy credential</button>
        <button className="icon-button" aria-label="Hide one-time credential" onClick={() => setCredential(null)}><X size={17}/></button>
      </div>
    </section>}

    {showForm && canManage && <form className="records-form device-form" onSubmit={provision}>
      <div className="records-form-heading"><div><strong>Provision a new reader</strong><p>A unique 256-bit credential is generated and shown once. Only its SHA-256 hash is stored.</p></div></div>
      <div className="records-form-grid">
        <label className="records-field">Device code<input required minLength={3} maxLength={32} pattern="[A-Za-z0-9_-]+" value={deviceCode} onChange={event => setDeviceCode(event.target.value.toUpperCase())} placeholder="e.g. MAIN-GATE-01"/></label>
        <label className="records-field">Device label<input required minLength={2} maxLength={100} value={label} onChange={event => setLabel(event.target.value)} placeholder="Main gate reader"/></label>
        <label className="records-field">Assigned class<select value={classId} onChange={event => setClassId(event.target.value)}><option value="">No class assigned</option>{classes.filter(item => item.status === "active").map(item => <option key={item.id} value={item.id}>{item.name}{item.division ? " · " + item.division : ""}</option>)}</select></label>
      </div>
      <div className="records-form-actions"><button type="button" className="button button-secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? "Provisioning…" : "Generate credential"}</button></div>
    </form>}

    {revokeId && canManage && <div className="device-dialog-backdrop">
      <form className="device-revoke-dialog" onSubmit={revoke}>
        <div className="device-dialog-heading"><div><div className="eyebrow">ACCESS REVOCATION</div><h2>Revoke this reader?</h2></div><button type="button" className="icon-button" aria-label="Close dialog" onClick={() => setRevokeId(null)}><X size={17}/></button></div>
        <p>The device will immediately lose access. This action is recorded in the institution audit history.</p>
        <label className="records-field">Reason<textarea required minLength={10} maxLength={300} rows={3} value={revokeReason} onChange={event => setRevokeReason(event.target.value)} placeholder="Explain why this reader is being revoked."/></label>
        <div className="records-form-actions"><button type="button" className="button button-secondary" onClick={() => setRevokeId(null)}>Cancel</button><button className="button button-danger" disabled={saving}>{saving ? "Revoking…" : "Revoke device"}</button></div>
      </form>
    </div>}

    <div className="records-toolbar">
      <div className="records-summary"><Monitor size={15}/><strong>{devices.length}</strong><span>{devices.length === 1 ? "device" : "devices"}</span></div>
      <button className="button button-secondary" onClick={() => void loadDevices()} disabled={loading}><RefreshCw size={15}/>Refresh</button>
    </div>

    <div className="records-table-wrap"><table className="records-table devices-table">
      <thead><tr><th>READER</th><th>ASSIGNED CLASS</th><th>STATUS</th><th>LAST SEEN</th><th>FIRMWARE</th><th>CREDENTIAL</th>{canManage && <th>ACTIONS</th>}</tr></thead>
      <tbody>
        {loading ? <tr><td colSpan={canManage ? 7 : 6} className="records-state">Loading device records…</td></tr>
          : devices.length === 0 ? <tr><td colSpan={canManage ? 7 : 6} className="records-state">No readers registered for this institution yet.</td></tr>
          : devices.map(device => <tr key={device.id}>
            <td><strong className="records-person">{device.label}</strong><span className="device-code">{device.device_code}</span></td>
            <td>{device.classes ? device.classes.name + (device.classes.division ? " · " + device.classes.division : "") : "Unassigned"}</td>
            <td><span className={"records-status records-status--" + device.status}>{device.status}</span></td>
            <td>{lastSeen(device.last_seen_at)}</td>
            <td>{device.firmware_version ?? "Not reported"}</td>
            <td><span className="records-mono">v{device.credential_version}</span></td>
            {canManage && <td className="records-row-actions">
              {device.status === "active" && <><button className="records-action" disabled={saving} onClick={() => void rotate(device)}><RotateCw size={13}/>Rotate</button><button className="records-action device-revoke-action" disabled={saving} onClick={() => { setRevokeId(device.id); setRevokeReason(""); }}><ShieldAlert size={13}/>Revoke</button></>}
            </td>}
          </tr>)}
      </tbody>
    </table></div>
    <p className="records-footnote">Device credentials are stored as one-way hashes. Rotation revokes the previous credential; revocation disables the reader immediately.</p>
  </section>;
}
