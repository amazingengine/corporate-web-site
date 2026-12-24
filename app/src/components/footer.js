import React from "react"

import logo from "../images/logo-dark.svg"
import company from "../data/company.json"
import SmartLink from "./smart-link"
import { navItems } from "./header"

const Footer = () => (
  <footer className="site-footer">
    <div className="wrap site-footer__in">
      <a href="/" className="site-footer__logo">
        <img src={logo} alt={company.nameJa} width="196" height="84" />
      </a>
      <nav aria-label="フッターナビゲーション">
        <ul>
          {navItems.map(item => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
          <li>
            <a href="/ai/words/">小川善隆の言葉</a>
          </li>
        </ul>
      </nav>
      <nav aria-label="関連サイト">
        <ul>
          {company.sites.map(site => (
            <li key={site.url}>
              <SmartLink href={site.url}>{site.label}</SmartLink>
            </li>
          ))}
        </ul>
      </nav>
      <small>Copyright {company.nameEn}</small>
    </div>
  </footer>
)

export default Footer
