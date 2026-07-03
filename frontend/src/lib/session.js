const KEY = "smart_ai_chef_session_id";

export function getSessionId() {
    let id = localStorage.getItem(KEY);
    if (!id) {
        id = `s_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
        localStorage.setItem(KEY, id);
    }
    return id;
}
