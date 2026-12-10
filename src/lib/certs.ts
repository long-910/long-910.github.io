import { load } from "js-yaml";
import raw from "../data/certifications.yml?raw";
import { localUrl } from "./remote-assets.mjs";

export type Cert = {
  name: string;
  short?: string;
  issuer: string;
  date: string;
  category?: string;
  image: string;
  credit?: string;
};

export const CERTS: Cert[] = (load(raw) as Cert[]).map((c) => ({
  ...c,
  date: String(c.date),
  image: localUrl(c.image),
}));
