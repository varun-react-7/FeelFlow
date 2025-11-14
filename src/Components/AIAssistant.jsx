import React, { useState, useRef, useEffect } from 'react';
import { chatWithAI, buildHealthSystemPrompt } from '../lib/ai';

const SUGGESTIONS = [
	'How can I improve my sleep quality?',
	'Create a 7-day healthy meal plan under 2,000 kcal/day.',
	'Gentle yoga routine for stress relief (20 minutes).',
	'What are early signs of depression and what should I do?',
	'Beginner home workout without equipment (30 minutes).',
];

export default function AIAssistant() {
	const [input, setInput] = useState('');
	const [messages, setMessages] = useState([
		buildHealthSystemPrompt(),
		{ role: 'assistant', content: 'Hi! I\'m here to help with sleep, mood, depression, healthy meals, yoga, and fitness. How can I support you today?' }
	]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');
	const endRef = useRef(null);

	useEffect(() => {
		endRef.current?.scrollIntoView({ behavior: 'smooth' });
	}, [messages, isLoading]);

	const handleSend = async (text) => {
		const content = (text ?? input).trim();
		if (!content || isLoading) return;
		setError('');
		const next = [...messages, { role: 'user', content }];
		setMessages(next);
		setInput('');
		setIsLoading(true);
		try {
			const reply = await chatWithAI(next.filter(m => m.role !== 'system' || m === next[0]));
			setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
		} catch (e) {
			setError(e.message || 'Something went wrong');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="container py-4 position-relative" style={{ zIndex: 2 }}>
			{/* Animated Background */}
			<div className="animated-background">
				<div className="gradient-overlay"></div>
				<div className="floating-shapes">
					<div className="shape shape-1"></div>
					<div className="shape shape-2"></div>
					<div className="shape shape-3"></div>
					<div className="shape shape-4"></div>
					<div className="shape shape-5"></div>
				</div>
			</div>

			<div className="row justify-content-center">
				<div className="col-12 col-lg-8">
								<button 
									className="btn btn-outline-secondary btn-sm me-3 mb-3" 
									onClick={() => window.history.back()}
									title="Go back"
								>
									← Back
								</button>
					<div className="card shadow-sm rounded-4 border border-primary border-2 h-screen">
						<div className="card-body p-4">
							<div className="d-flex align-items-center mb-3">
								<h5 className="card-title text-center text-primary flex-grow-1 mb-0">Your Personal AI Assistance</h5>
							</div>
							<p className="text-muted mb-4 mt-2 text-center">Ask about health, mood, depression, healthy meals, yoga, and fitness. This assistant is supportive and not a substitute for professional care.</p>

							{/* Chat area */}
							<div className="mb-3" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
								{messages
									.filter(m => m.role !== 'system')
									.map((m, idx) => (
										<div key={idx} className={`d-flex mb-3 ${m.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
											<div className={`p-3 rounded-4 ${m.role === 'user' ? 'bg-primary text-white' : 'bg-light'}`} style={{ maxWidth: '85%' }}>
												<div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
											</div>
										</div>
									))}
								{isLoading && (
									<div className="text-muted small">Thinking…</div>
								)}
								<div ref={endRef} />
							</div>

							{error && (
								<div className="alert alert-danger" role="alert">{error}</div>
							)}

							{/* Suggestions */}
							<div className="mb-3 d-flex flex-wrap gap-2">
								{SUGGESTIONS.map((s) => (
									<button key={s} className="btn btn-sm btn-outline-secondary rounded-pill" onClick={() => handleSend(s)}>
										{s}
									</button>
								))}
							</div>

							{/* Input */}
							<div className="d-flex gap-2">
								<input
									type="text"
									className="form-control"
									placeholder="Ask anything about wellbeing…"
									value={input}
									onChange={(e) => setInput(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === 'Enter') handleSend();
									}}
								/>
								<button className="btn btn-primary" disabled={isLoading || !input.trim()} onClick={() => handleSend()}>
									Send
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}


