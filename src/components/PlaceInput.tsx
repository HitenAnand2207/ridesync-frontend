'use client';

import { useEffect, useRef, useState } from 'react';
import { searchPlaces } from '@/lib/places';
import { splitPlace } from '@/lib/format';
import type { Place } from '@/types';
import { Field } from './Field';

interface Props {
  label: string;
  placeholder: string;
  value: Place;
  error?: string;
  onChange: (place: Place) => void;
}

export default function PlaceInput({ label, placeholder, value, error, onChange }: Props) {
  const [options, setOptions] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const pending = useRef<{ timer?: ReturnType<typeof setTimeout>; request?: AbortController }>({});

  const stop = () => {
    clearTimeout(pending.current.timer);
    pending.current.request?.abort();
  };
  useEffect(() => stop, []);

  const type = (name: string) => {
    onChange({ name });
    stop();
    setActive(-1);
    if (name.trim().length < 3) {
      setOptions([]);
      return;
    }
    pending.current.timer = setTimeout(async () => {
      const request = new AbortController();
      pending.current.request = request;
      // Suggestions are a convenience: typed text still works without them.
      const found = await searchPlaces(name.trim(), request.signal).catch(() => []);
      if (request.signal.aborted) return;
      setOptions(found);
      setOpen(true);
    }, 350);
  };

  const pick = (place: Place) => {
    stop();
    onChange(place);
    setOptions([]);
    setOpen(false);
  };

  const shown = open && options.length > 0;
  return (
    <Field label={label} error={error}>
      {(props) => (
        <div className="relative">
          <input
            {...props}
            className="input"
            role="combobox"
            aria-expanded={shown}
            aria-autocomplete="list"
            aria-controls={`${props.id}-list`}
            aria-activedescendant={shown && active >= 0 ? `${props.id}-${active}` : undefined}
            autoComplete="off"
            maxLength={200}
            placeholder={placeholder}
            value={value.name}
            onChange={(e) => type(e.target.value)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={(e) => {
              if (!shown) return;
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const step = e.key === 'ArrowDown' ? 1 : -1;
                setActive((active + step + options.length) % options.length);
              } else if (e.key === 'Enter' && active >= 0) {
                e.preventDefault();
                pick(options[active]);
              } else if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
          />
          {shown && (
            <ul id={`${props.id}-list`} role="listbox" aria-label={label} className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-auto rounded-md border-2 border-ink bg-surface text-ink">
              {options.map((place, i) => {
                const { name, area } = splitPlace(place.name);
                return (
                  <li
                    key={place.name}
                    id={`${props.id}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    className={`cursor-pointer px-3 py-2 ${i === active ? 'bg-ground' : ''}`}
                    onMouseEnter={() => setActive(i)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      pick(place);
                    }}
                  >
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-base text-soft">{area}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Field>
  );
}
