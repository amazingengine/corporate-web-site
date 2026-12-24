import PropTypes from "prop-types"
import React, { useEffect, useState } from "react"

import logo from "../images/logo.svg"
import company from "../data/company.json"

export const navItems = [
  { href: "/#services", label: "頼めること" },
  { href: "/#works", label: "実績" },
  { href: "/ai/", label: "AI事業" },
  { href: "/#news", label: "お知らせ" },
  { href: "/#company", label: "会社概要" },
]

const Header = ({ contactHref }) => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = event => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <header className={`site-header${open ? " is-open" : ""}`}>
      <div className="wrap site-header__in">
        <a href="/" className="site-header__logo">
          <img src={logo} alt={company.nameJa} width="129" height="52" />
        </a>
        <nav
          id="site-nav"
          className="site-nav"
          aria-label="メインナビゲーション"
        >
          <ul>
            {navItems.map(item => (
              <li key={item.href}>
                <a href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a
          className="button button--small"
          href={contactHref}
          onClick={() => setOpen(false)}
        >
          相談する
        </a>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          <span className="menu-button__bars" aria-hidden="true" />
          {open ? "閉じる" : "メニュー"}
        </button>
      </div>
    </header>
  )
}

Header.propTypes = {
  contactHref: PropTypes.string.isRequired,
}

export default Header
