import PropTypes from "prop-types"
import React, { useEffect, useState } from "react"

import contact from "../data/contact.json"

const DOMAIN = "amazingengine.co.jp"

// Windows の Chrome は、2048字を超える mailto を黙って開かない
const mailtoLimit = () =>
  /Windows/.test(window.navigator.userAgent) ? 2000 : 8000

const writeDraft = topic =>
  contact.draft.map(line => (line === "{用件}" ? topic.line : line)).join("\n")

// 公開中のサイトと同じく、配信する HTML には <at> と書いておき、
// ブラウザで開いた時だけ本物のアドレスにする（迷惑メール対策）
const useAddress = user => {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return ready ? `${user}@${DOMAIN}` : null
}

const Address = ({ user }) => {
  const address = useAddress(user)
  return address ? (
    <a href={`mailto:${address}`}>
      {user}@<wbr />
      {DOMAIN}
    </a>
  ) : (
    <span>{`${user}<at>${DOMAIN}`}</span>
  )
}

const copyText = text => {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text)
  }
  const area = document.createElement("textarea")
  area.value = text
  document.body.appendChild(area)
  area.select()
  const done = document.execCommand("copy")
  document.body.removeChild(area)
  return done ? Promise.resolve() : Promise.reject(new Error("copy failed"))
}

const Contact = ({ topic, onTopic }) => {
  const current =
    contact.topics.find(item => item.id === topic) || contact.topics[0]
  const address = useAddress("spokesman")
  const [message, setMessage] = useState("")
  useEffect(() => setMessage(""), [current.id])

  // 内容を選び直しても、書き込んだ文は残して、用件の1行だけを差し替える
  const [written, setWritten] = useState(null)
  const draft = written
    ? written.text.replace(written.line, current.line)
    : writeDraft(current)

  const copy = (text, label) =>
    copyText(text).then(
      () => setMessage(`${label}をコピーしました。`),
      () =>
        setMessage("コピーできませんでした。文字を選んでコピーしてください。")
    )

  const openMail = event => {
    event.preventDefault()
    const head = `mailto:${address}?subject=${encodeURIComponent(
      current.subject
    )}`
    const full = `${head}&body=${encodeURIComponent(
      draft.replace(/\n/g, "\r\n")
    )}`
    if (full.length <= mailtoLimit()) {
      window.location.href = full
      setMessage(
        "メールソフトが開きます。開かない時は、宛先と本文をコピーしてお送りください。"
      )
      return
    }
    copyText(draft).then(
      () => {
        window.location.href = head
        setMessage(
          "本文が長いので、コピーしました。開いたメールに貼り付けてお送りください。"
        )
      },
      () =>
        setMessage("本文が長いので、コピーして、メールに貼り付けてください。")
    )
  }

  return (
    <section id="contact" className="band contact">
      <div className="wrap contact__in">
        <div className="contact__lead">
          <h2 id="h_contact">{contact.title}</h2>
          <p>{contact.lead}</p>
          <fieldset>
            <legend>ご相談の内容</legend>
            {contact.topics.map(item => (
              <label key={item.id}>
                <input
                  type="radio"
                  name="topic"
                  value={item.id}
                  checked={item.id === current.id}
                  onChange={() => onTopic(item.id)}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </fieldset>
          <dl className="contact__others">
            <div>
              <dt>一般のお問い合わせ</dt>
              <dd>
                <Address user="contact" />
              </dd>
            </div>
            <div>
              <dt>採用について</dt>
              <dd>
                <Address user="employment" />
              </dd>
            </div>
          </dl>
        </div>

        <div className="sheet">
          <dl>
            <div>
              <dt>宛先</dt>
              <dd>
                <Address user="spokesman" />
              </dd>
            </div>
            <div>
              <dt>件名</dt>
              <dd>{current.subject}</dd>
            </div>
          </dl>
          <textarea
            className="sheet__body"
            aria-label="本文"
            rows="13"
            value={draft}
            onChange={event =>
              setWritten({ text: event.target.value, line: current.line })
            }
          />
          {address ? (
            <div className="sheet__buttons">
              <a
                className="button"
                href={`mailto:${address}`}
                onClick={openMail}
              >
                この内容でメールを開く
              </a>
              <button
                type="button"
                className="text-button"
                onClick={() => copy(address, "宛先")}
              >
                宛先をコピー
              </button>
              <button
                type="button"
                className="text-button"
                onClick={() => copy(draft, "本文")}
              >
                本文をコピー
              </button>
              <p role="status">{message}</p>
            </div>
          ) : (
            <p>{"<at> は @ に変えて、お送りください。"}</p>
          )}
        </div>
      </div>
    </section>
  )
}

Address.propTypes = {
  user: PropTypes.string.isRequired,
}

Contact.propTypes = {
  topic: PropTypes.string,
  onTopic: PropTypes.func.isRequired,
}

export default Contact
