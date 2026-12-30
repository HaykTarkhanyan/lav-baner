// Feed readers that subscribed before 2026-12-31 still ask here.
import { feed } from "../../feed";

export const GET = () => feed("hy");
