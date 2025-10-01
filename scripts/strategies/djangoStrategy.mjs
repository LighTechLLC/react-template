import process from "node:process";
import * as cheerio from "cheerio";
import { BaseStrategy } from "./baseStrategy.mjs";

export class DjangoStrategy extends BaseStrategy {
  _getSetCookie(response, names) {
    const setCookie = response.headers.get("set-cookie");
    const cookies = [];

    for (let i = 0; i < names.length; i++) {
      const name = names[i];
      let cookie = null;

      if (setCookie) {
        const regex = new RegExp(`${name}=([^;]+)`);
        const match = setCookie.match(regex);
        if (match) cookie = match[1];
      }

      if (!cookie) {
        console.error(`❌ Не удалось достать ${name} из Set-Cookie`);
        process.exit(1);
      }

      cookies.push(cookie);
    }

    return cookies;
  }

  async download(url) {
    await super.download(url);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch: ${response.status} ${response.statusText}`,
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const csrfmiddlewaretoken = $("input[name=csrfmiddlewaretoken]").val();
    const next = $("input[name=next]").val();
    const submit = $("input[name=submit]").val();

    const csrftoken = this._getSetCookie(response, ["csrftoken"])[0];

    const urlObj = new URL(response.url);
    urlObj.search = "";

    const urlWithoutSearch = urlObj.toString();
    const payload = new URLSearchParams({
      username: process.env.SPEC_USERNAME,
      password: process.env.SPEC_PASSWORD,
      next,
      submit,
      csrfmiddlewaretoken,
    });

    const loginResponse = await fetch(urlWithoutSearch, {
      body: payload,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Cookie: `csrftoken=${csrftoken}`,
        "X-CSRFToken": csrftoken,
        Referer: response.url,
        Origin: urlObj.origin,
      },
      method: "POST",
      redirect: "manual",
    });

    const sessionid = this._getSetCookie(loginResponse, ["sessionid"]);
    const redirectURL = loginResponse.headers.get("location");
    const nextUrl = new URL(redirectURL, urlObj.origin);

    const docResponse = await fetch(nextUrl, {
      headers: {
        Cookie: `csrftoken=${csrftoken}; sessionid=${sessionid}`,
      },
    });

    return await docResponse.text();
  }
}
