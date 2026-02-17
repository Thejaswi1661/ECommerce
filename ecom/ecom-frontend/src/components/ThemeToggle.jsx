import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'theme-preference'; // 'light' | 'dark'

export default function ThemeToggle() {
	const [theme, setTheme] = useState(() => {
		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved) return saved;
		} catch (e) {}
		// fallback to system preference
		return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	});

	useEffect(() => {
		document.documentElement.setAttribute('data-theme', theme);
		try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) {}
	}, [theme]);

	const toggle = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

	return (
		<button aria-label="Toggle theme" title="Toggle light / dark" className="theme-toggle btn-ghost" onClick={toggle}>
			{theme === 'dark' ? <span className="icon">☀️</span> : <span className="icon">🌙</span>}
		</button>
	);
}
