import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Field from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import { api, ApiError } from '../../services/api.js';
import { useContent } from '../../context/ContentContext.jsx';

function initialTopic(params, services, products) {
  const product = params.get('product');
  const service = params.get('service');
  if (product && products.some((p) => p.slug === product)) return `product:${product}`;
  if (service && services.some((s) => s.slug === service)) return `service:${service}`;
  return 'general';
}

function describeTopic(topic, services, products) {
  if (topic.startsWith('product:')) {
    const p = products.find((x) => x.slug === topic.slice(8));
    return { type: 'demo_request', productSlug: p?.slug, subject: `Demo request: ${p?.name}` };
  }
  if (topic.startsWith('service:')) {
    const s = services.find((x) => x.slug === topic.slice(8));
    return { type: 'general', subject: `Enquiry: ${s?.title}` };
  }
  return { type: 'general', subject: 'General enquiry' };
}

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (!/^[+\d\s()-]*$/.test(v.phone)) e.phone = 'Use digits, spaces, + and - only.';
  if (v.message.trim().length < 10) e.message = 'Write at least 10 characters so we can help.';
  return e;
}

export default function ContactForm() {
  const [params] = useSearchParams();
  const { services, products, settings, status: contentStatus } = useContent();
  const site = settings;
  const [values, setValues] = useState({ name: '', email: '', phone: '', topic: 'general', message: '', website: '' });
  const touched = useRef(false);
  useEffect(() => {
    if (contentStatus === 'ready' && !touched.current) setValues((v) => ({ ...v, topic: initialTopic(params, services, products) }));
  }, [contentStatus, params, services, products]);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed
  const [failure, setFailure] = useState('');

  const set = (key) => (e) => { if (key === 'topic') touched.current = true; setValues((v) => ({ ...v, [key]: e.target.value })); };

  async function onSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById('contact-form')?.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    setStatus('sending'); setFailure('');
    try {
      await api('/contact', {
        method: 'POST',
        body: {
          name: values.name, email: values.email, phone: values.phone || undefined,
          message: values.message, website: values.website, ...describeTopic(values.topic, services, products),
        },
      });
      setStatus('sent');
    } catch (err) {
      if (err instanceof ApiError && err.fields && Object.keys(err.fields).length) setErrors(err.fields);
      setFailure(err instanceof ApiError ? err.message : 'Something went wrong.');
      setStatus('failed');
    }
  }

  if (status === 'sent') {
    return (
      <div className="form-success" role="status">
        <h2>Message sent</h2>
        <p>Thank you, {values.name.split(' ')[0]}. We have received your message and will reply to {values.email} within one working day.</p>
        <Button variant="secondary" onClick={() => { setValues({ name: '', email: '', phone: '', topic: 'general', message: '', website: '' }); setStatus('idle'); }}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form id="contact-form" className="contact-form" onSubmit={onSubmit} noValidate>
      {status === 'failed' && (
        <div className="form-alert" role="alert">
          <strong>Your message was not sent.</strong> {failure} You can also reach us on{' '}
          <a href={`tel:${(site.contact.phone || '').replace(/\s/g, '')}`}>{site.contact.phone}</a> or at{' '}
          <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
        </div>
      )}
      <div className="form-grid">
        <Field label="Full name" name="name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} required />
        <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set('email')} error={errors.email} required />
        <Field label="Phone or WhatsApp (optional)" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={values.phone} onChange={set('phone')} error={errors.phone} />
        <Field label="What is this about?" as="select" name="topic" value={values.topic} onChange={set('topic')}>
          <option value="general">General enquiry</option>
          <optgroup label="Services">
            {services.map((s) => <option key={s.slug} value={`service:${s.slug}`}>{s.title}</option>)}
          </optgroup>
          <optgroup label="Request a demo">
            {products.map((p) => <option key={p.slug} value={`product:${p.slug}`}>{p.name}</option>)}
          </optgroup>
        </Field>
        <Field label="Message" as="textarea" name="message" className="full" value={values.message} onChange={set('message')} error={errors.message} hint="Tell us what you need and, if you have one, your deadline." required />
        {/* Honeypot: hidden from people, filled by bots */}
        <div className="hp" aria-hidden="true">
          <label>Leave this empty<input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} /></label>
        </div>
        <div className="full">
          <Button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</Button>
        </div>
      </div>
    </form>
  );
}
