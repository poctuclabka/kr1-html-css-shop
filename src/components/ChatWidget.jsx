import { useEffect, useRef, useState } from 'react';
import { useShop } from '../context/ShopContext.jsx';

const quickQuestions = [
  'Сколько стоит доставка?',
  'Как оформить заказ?',
  'Как подобрать корм?',
  'Какие есть промокоды?',
];

function formatTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatWidget() {
  const { chatMessages, sendChatMessage, clearChat } = useShop();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      launcherRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [chatMessages, open]);

  const send = (value) => {
    const message = String(value || '').trim();
    if (!message) return;
    sendChatMessage(message);
    setText('');
    inputRef.current?.focus();
  };

  const submit = (event) => {
    event.preventDefault();
    send(text);
  };

  return (
    <div className="chat-widget">
      {open && (
        <section
          id="chat-panel"
          className="chat-panel"
          role="dialog"
          aria-labelledby="chat-title"
        >
          <div className="chat-panel__header">
            <div>
              <h2 id="chat-title">Помощник «Лапки и Хвосты»</h2>
              <span>Онлайн-помощник</span>
            </div>
            <div className="chat-panel__actions">
              <button type="button" className="chat-clear" onClick={clearChat}>
                Очистить
              </button>
              <button
                type="button"
                className="btn-close"
                aria-label="Закрыть чат"
                onClick={() => setOpen(false)}
              />
            </div>
          </div>

          <div className="chat-messages" ref={logRef} role="log" aria-live="polite">
            {chatMessages.map((message) => (
              <div
                className={`chat-message chat-message--${message.from}`}
                key={message.id}
              >
                <span className="chat-message__bubble">{message.text}</span>
                <span className="chat-message__time">{formatTime(message.time)}</span>
              </div>
            ))}
          </div>

          <div className="chat-quick" role="group" aria-label="Быстрые вопросы">
            {quickQuestions.map((question) => (
              <button
                type="button"
                key={question}
                onClick={() => send(question)}
              >
                {question}
              </button>
            ))}
          </div>

          <form className="chat-form" onSubmit={submit}>
            <label className="visually-hidden" htmlFor="chat-input">
              Сообщение помощнику
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              type="text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Напишите сообщение…"
              autoComplete="off"
            />
            <button type="submit" className="btn btn-primary">
              Отправить
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        ref={launcherRef}
        className={`chat-launcher${open ? ' is-open' : ''}`}
        aria-label={open ? 'Закрыть чат с помощником' : 'Открыть чат с помощником'}
        aria-expanded={open}
        aria-controls={open ? 'chat-panel' : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">{open ? '×' : '💬'}</span>
      </button>
    </div>
  );
}
