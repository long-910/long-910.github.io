import { load } from "js-yaml";
import raw from "../data/certifications.yml?raw";

export type Cert = {
  name: string;
  short?: string;
  issuer: string;
  date: string;
  category?: string;
  image: string;
  credit?: string;
};

export const CERTS: Cert[] = (load(raw) as Cert[]).map((c) => ({ ...c, date: String(c.date) }));
