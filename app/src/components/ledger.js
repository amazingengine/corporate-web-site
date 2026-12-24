import React from "react"

import company from "../data/company.json"
import news from "../data/news.json"
import SmartLink from "./smart-link"

const NEWS_VISIBLE = 5

const NewsList = ({ items }) => (
  <ul className="news">
    {items.map(item => (
      <li key={item.date + item.title}>
        <time dateTime={item.date}>{item.date.replace(/-/g, ".")}</time>
        {item.url ? (
          <SmartLink href={item.url}>{item.title}</SmartLink>
        ) : (
          <span>{item.title}</span>
        )}
      </li>
    ))}
  </ul>
)

// お知らせと会社概要を、帳簿のように左右へ並べる
const Ledger = () => (
  <div className="band ledger">
    <div className="wrap ledger__in">
      <section id="news">
        <h2 id="h_news">お知らせ</h2>
        <NewsList items={news.slice(0, NEWS_VISIBLE)} />
        {news.length > NEWS_VISIBLE && (
          <details>
            <summary>過去のお知らせを見る</summary>
            <NewsList items={news.slice(NEWS_VISIBLE)} />
          </details>
        )}
      </section>
      <section id="company">
        <h2 id="h_about">会社概要</h2>
        <dl className="profile">
          {company.profile.map(row => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>
                {row.value}
                {row.sub && <span>{row.sub}</span>}
                {row.link && (
                  <SmartLink href={row.link.url}>{row.link.label}</SmartLink>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  </div>
)

export default Ledger
