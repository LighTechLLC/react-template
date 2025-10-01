import { BaseStrategy } from "./baseStrategy.mjs";

export class PublicStrategy extends BaseStrategy {
  async download(url) {
    await super.download(url);

    const res = await fetch(url);

    if (!res.ok)
      throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);

    return await res.text();
  }
}
