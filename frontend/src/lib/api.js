import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

const http = axios.create({ baseURL: API, timeout: 120_000 });

export async function generateMenu(payload) {
    const { data } = await http.post("/menu/generate", payload);
    return data; // { menu_id, id, status }
}

export async function pollMenu(menuId, { intervalMs = 3000, timeoutMs = 240_000 } = {}) {
    const start = Date.now();
    // eslint-disable-next-line no-constant-condition
    while (true) {
        const menu = await getMenu(menuId);
        if (menu.status === "ready") return menu;
        if (menu.status === "failed") {
            throw new Error(menu.error || "Menu generation failed");
        }
        if (Date.now() - start > timeoutMs) {
            throw new Error("Timed out waiting for menu");
        }
        await new Promise((r) => setTimeout(r, intervalMs));
    }
}

export async function getMenu(menuId) {
    const { data } = await http.get(`/menu/${menuId}`);
    return data;
}

export async function listMenus(sessionId) {
    const { data } = await http.get(`/menus`, { params: { session_id: sessionId } });
    return data.menus || [];
}

export async function generateDishImage(menuId, dishId) {
    const { data } = await http.post(`/menu/${menuId}/image`, { dish_id: dishId });
    return data.image || null;
}

export async function deleteMenu(menuId, sessionId) {
    const { data } = await http.delete(`/menu/${menuId}`, { params: { session_id: sessionId } });
    return data;
}
