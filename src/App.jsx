import { useEffect, useMemo, useState } from 'react';

const categoryConfig = [
  { key: '构图', en: 'Composition', icon: '▧', subtitle: '理解构图逻辑与画面组织方式' },
  { key: '光线', en: 'Lighting', icon: '☼', subtitle: '理解光线的方向、质感与情绪表达' },
  { key: '镜头与景别', en: 'Lens & Shot', icon: '◉', subtitle: '选择焦段与景别，控制叙事距离' },
  { key: '色调', en: 'Color Tone', icon: '◌', subtitle: '通过色彩关系塑造氛围' },
  { key: '海报风格', en: 'Poster Style', icon: '▤', subtitle: '定义海报语言与视觉风格' },
  { key: '画面质感', en: 'Texture', icon: '◇', subtitle: '打造画面颗粒、锐度与材质感' },
  { key: '场景与环境', en: 'Scene', icon: '⌂', subtitle: '建立环境语境与空间氛围' },
  { key: '运镜与视角', en: 'Camera Move', icon: '↔', subtitle: '通过镜头运动强化叙事' },
  { key: '风格技法', en: 'Style', icon: '✧', subtitle: '常见 AI 视觉技法集合' },
  { key: '后期控制', en: 'Post', icon: '◫', subtitle: '关键后期控制参数' },
  { key: '抽象表达', en: 'Abstract', icon: '∞', subtitle: '抽象叙事与概念视觉表达' }
];

const basePromptZh = '高质量专业视觉作品，主体明确，构图清晰，光影自然，细节丰富';
const basePromptEn = 'high quality professional visual artwork, clear subject, strong composition, natural lighting, rich details';

const terms = [
  {
    id: 'light-rembrandt',
    category: '光线',
    nameZh: '伦勃朗光',
    nameEn: 'Rembrandt Lighting',
    oneLineDesc: '面部一侧受光，另一侧形成三角形亮区。',
    tags: ['人像', '经典布光', '电影感'],
    explanationZh: '一种经典人物布光方式，面部一侧受光，另一侧形成三角形亮区，常用于成熟、深沉、电影感人像。',
    scenesZh: ['人像摄影', '电影海报', '艺术肖像', '情绪片'],
    promptZh: '伦勃朗光，电影感人像，面部一侧受光，另一侧柔和阴影，专业棚拍，高级肖像摄影。',
    promptEn: 'Rembrandt lighting, cinematic portrait, one side illuminated, soft shadow on the other side, professional studio photography.',
    demoImage: '/demo/lighting/people-伦勃朗.png'
  },
  {
    id: 'light-back',
    category: '光线',
    nameZh: '逆光',
    nameEn: 'Backlighting',
    oneLineDesc: '光源位于被摄体后方，形成轮廓光。',
    tags: ['轮廓', '氛围感', '戏剧性'],
    explanationZh: '逆光可增强空间层次，突出轮廓，常用于情绪叙事与电影视觉。',
    scenesZh: ['风光人像', '剧情海报', '广告视觉'],
    promptZh: '逆光布光，主体轮廓清晰，层次分明，氛围感强。',
    promptEn: 'backlighting setup, crisp subject rim, layered depth, strong atmosphere.',
    demoImage: '/demo/lighting/people-逆光.png'
  },
  {
    id: 'light-rim',
    category: '光线',
    nameZh: '轮廓光',
    nameEn: 'Rim Light',
    oneLineDesc: '在被摄体边缘形成高光轮廓。',
    tags: ['分离背景', '立体感'],
    explanationZh: '轮廓光常用于暗背景，帮助主体从背景中分离。',
    scenesZh: ['棚拍肖像', '商业海报'],
    promptZh: '轮廓光，边缘高光分离背景，主体立体。',
    promptEn: 'rim light, edge highlights separating subject from background.',
    demoImage: '/demo/lighting/people-轮廓.png'
  },
  {
    id: 'light-soft',
    category: '光线',
    nameZh: '柔和侧光',
    nameEn: 'Soft Side Light',
    oneLineDesc: '来自侧面的柔和光线，塑造自然立体。',
    tags: ['自然', '高级感', '柔和'],
    explanationZh: '柔和侧光能让肤质表现更自然，阴影过渡更平滑。',
    scenesZh: ['写真', '商业人像'],
    promptZh: '柔和侧光，阴影过渡平滑，肤质自然。',
    promptEn: 'soft side lighting, smooth shadow transition, natural skin texture.',
    demoImage: '/demo/lighting/people-柔光.png'
  },
  {
    id: 'light-cine',
    category: '光线',
    nameZh: '电影感光影',
    nameEn: 'Cinematic Lighting',
    oneLineDesc: '强调明暗对比与层次，服务叙事表达。',
    tags: ['电影感', '高对比', '氛围'],
    explanationZh: '通过明暗分区与反差，强化角色情绪和剧情张力。',
    scenesZh: ['角色海报', '剧情封面'],
    promptZh: '电影感光影，对比强烈，氛围浓郁。',
    promptEn: 'cinematic lighting, strong contrast, intense atmosphere.',
    demoImage: '/demo/lighting/people-电影.png'
  },
  {
    id: 'comp-third',
    category: '构图',
    nameZh: '三分法构图',
    nameEn: 'Rule of Thirds',
    oneLineDesc: '将主体置于三分交点，视觉更平衡。',
    tags: ['通用', '平衡'],
    explanationZh: '九宫格交点可有效组织主体与环境关系，提升画面节奏。',
    scenesZh: ['人像', '街拍', '海报'],
    promptZh: '三分法构图，主体位于三分交点，画面平衡自然。',
    promptEn: 'rule of thirds composition, subject at intersections, naturally balanced.',
    demoImage: '/demo/composition/comp-centered_中心构图.png'
  },
  {
    id: 'lens-85',
    category: '镜头与景别',
    nameZh: '85mm 人像镜头',
    nameEn: '85mm Portrait Lens',
    oneLineDesc: '背景压缩明显，人物更突出。',
    tags: ['人像', '压缩感'],
    explanationZh: '85mm 焦段适合中近景人像，面部比例更自然。',
    scenesZh: ['商业人像', '写真'],
    promptZh: '85mm 人像镜头，背景压缩，人物主体突出。',
    promptEn: '85mm portrait lens, compressed background, emphasized subject.',
    demoImage: '/demo/lens-shot/lens-85mm-portrait_85mm人像镜头.png'
  },
  {
    id: 'tone-teal',
    category: '色调',
    nameZh: '青橙对比',
    nameEn: 'Teal Orange',
    oneLineDesc: '经典冷暖电影调色，人物更突出。',
    tags: ['电影感', '反差'],
    explanationZh: '青色阴影和橙色高光是电影海报常见组合。',
    scenesZh: ['电影海报', '商业视觉'],
    promptZh: '青橙色调，冷暖对比明显，电影感强。',
    promptEn: 'teal-orange grading, strong warm-cool contrast, cinematic style.',
    demoImage: '/demo/color-tone/color-橙青.png'
  },
  {
    id: 'poster-editorial',
    category: '海报风格',
    nameZh: '杂志封面风',
    nameEn: 'Editorial Cover',
    oneLineDesc: '时尚排版与人物视觉结合。',
    tags: ['时尚', '品牌'],
    explanationZh: '强调人物造型与版式平衡，适合品牌宣传。',
    scenesZh: ['时尚海报', '品牌封面'],
    promptZh: '杂志封面风，时尚排版，高级人物视觉。',
    promptEn: 'editorial cover style, fashion layout, premium portrait visual.',
    demoImage: '/demo/poster-style/poster-editorial_杂志封面风.png'
  },
  {
    id: 'texture-sharp',
    category: '画面质感',
    nameZh: '超清锐利',
    nameEn: 'Ultra Sharp',
    oneLineDesc: '细节清晰，边缘干净，商业感强。',
    tags: ['商业', '锐利'],
    explanationZh: '适合产品类视觉，强调材质与清晰度。',
    scenesZh: ['产品海报', '电商主图'],
    promptZh: '超清锐利质感，细节清晰，边缘干净。',
    promptEn: 'ultra sharp texture, crisp details, clean edges.',
    demoImage: '/demo/texture/texture-ultra-sharp_超清锐利.png'
  },
  {
    id: 'scene-rooftop',
    category: '场景与环境',
    nameZh: '城市天台',
    nameEn: 'City Rooftop',
    oneLineDesc: '都市层次与留白并存，画面通透。',
    tags: ['城市', '时尚'],
    explanationZh: '适合都市品牌视觉，空间层次丰富。',
    scenesZh: ['街头时尚', '品牌拍摄'],
    promptZh: '城市天台场景，都市层次分明，氛围现代。',
    promptEn: 'city rooftop scene, layered urban backdrop, modern mood.',
    demoImage: '/demo/scene-env/scene-city-rooftop_城市天台.png'
  },
  {
    id: 'move-push',
    category: '运镜与视角',
    nameZh: '推进镜头',
    nameEn: 'Dolly In',
    oneLineDesc: '镜头靠近主体，情绪逐步增强。',
    tags: ['叙事', '情绪'],
    explanationZh: '推进镜头常用于关键情绪节点。',
    scenesZh: ['剧情海报', '角色视觉'],
    promptZh: '推进镜头，靠近主体，情绪递进。',
    promptEn: 'dolly in shot, moving closer to subject, escalating emotion.',
    demoImage: '/demo/camera-move/move-dolly-in_推进镜头.png'
  },
  {
    id: 'style-double',
    category: '风格技法',
    nameZh: '双重曝光',
    nameEn: 'Double Exposure',
    oneLineDesc: '人物与场景叠加形成概念隐喻。',
    tags: ['概念', '艺术'],
    explanationZh: '常见于概念视觉与情绪海报表达。',
    scenesZh: ['艺术海报', '人物封面'],
    promptZh: '双重曝光风格，人像与场景叠加，隐喻感强。',
    promptEn: 'double exposure style, portrait blended with landscape, strong metaphor.',
    demoImage: '/demo/style/style-双重曝光.png'
  },
  {
    id: 'post-selective',
    category: '后期控制',
    nameZh: '选择性色彩',
    nameEn: 'Selective Color',
    oneLineDesc: '局部保留高饱和色强化焦点。',
    tags: ['焦点', '风格'],
    explanationZh: '通过局部色彩建立视觉中心。',
    scenesZh: ['广告海报', '社媒封面'],
    promptZh: '选择性色彩处理，局部高饱和，焦点明确。',
    promptEn: 'selective color grading, saturated accents, clear focal point.',
    demoImage: '/demo/color-tone/post-选择性色彩.png'
  },
  {
    id: 'abs-space',
    category: '抽象表达',
    nameZh: '超现实空间错位',
    nameEn: 'Spatial Dislocation',
    oneLineDesc: '打破透视逻辑，制造超现实冲突。',
    tags: ['梦境', '错位'],
    explanationZh: '用于概念型实验视觉表达。',
    scenesZh: ['概念海报', '艺术摄影'],
    promptZh: '超现实空间错位，透视关系打破，冲击感强。',
    promptEn: 'surreal spatial dislocation, broken perspective logic, high impact.',
    demoImage: '/demo/abstract/abs-超现实空间错位.png'
  }
];

function App() {
  const [activeCategory, setActiveCategory] = useState('光线');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTermId, setSelectedTermId] = useState('');
  const [selectedTermIds, setSelectedTermIds] = useState([]);
  const [copiedLabel, setCopiedLabel] = useState('');

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return terms.filter((t) => {
      if (t.category !== activeCategory) return false;
      if (!q) return true;
      return [t.nameZh, t.nameEn, t.oneLineDesc, t.tags.join(' '), t.explanationZh, t.promptZh, t.promptEn].join(' ').toLowerCase().includes(q);
    });
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    setSelectedTermId(filteredTerms[0]?.id || '');
  }, [activeCategory, searchQuery, filteredTerms]);

  const selectedTerm = filteredTerms.find((t) => t.id === selectedTermId) || filteredTerms[0] || null;
  const selectedTerms = selectedTermIds.map((id) => terms.find((t) => t.id === id)).filter(Boolean);

  const fullPromptZh = selectedTerms.length ? `${basePromptZh}，${selectedTerms.map((t) => t.promptZh).join('，')}` : basePromptZh;
  const fullPromptEn = selectedTerms.length ? `${basePromptEn}, ${selectedTerms.map((t) => t.promptEn).join(', ')}` : basePromptEn;

  const copyText = async (text, label) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(''), 2000);
    } catch (_) {}
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] p-4 md:p-6">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <header className="rounded-3xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
          <div className="grid items-center gap-5 xl:grid-cols-[1fr_660px]">
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-400 text-white">✧</div>
              <div>
                <h1 className="text-[46px] font-semibold leading-tight text-slate-900">AI 图像专业词汇可视化词典</h1>
                <p className="mt-1 text-[30px] leading-tight text-slate-500">把专业视觉语言，变成 AI 能听懂的提示词</p>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 px-4 py-3">
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="搜索：逆光、浅景深、电影感、双重曝光……" className="w-full text-[14px] text-slate-600 outline-none placeholder:text-slate-400" />
            </div>
          </div>
        </header>

        <div className="grid gap-4 xl:grid-cols-[280px_1fr_620px]">
          <aside className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:col-span-2 xl:col-span-1">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
              {categoryConfig.map((c) => (
                <button key={c.key} onClick={() => setActiveCategory(c.key)} className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left ${activeCategory === c.key ? 'border-transparent bg-gradient-to-r from-blue-500 to-blue-400 text-white' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'}`}>
                  <span className="flex items-center gap-3 text-[18px]"><span>{c.icon}</span>{c.key}</span>
                  <span>›</span>
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[16px] font-semibold text-slate-800">使用小贴士</div>
              <p className="mt-2 text-[14px] leading-6 text-slate-500">点击术语卡片查看详情，加入提示词并在底部自动组合完整 Prompt。</p>
              <button className="mt-3 text-[14px] font-medium text-blue-500">查看新手指南 →</button>
            </div>
          </aside>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[38px] font-semibold leading-tight text-slate-900">{activeCategory} · {categoryConfig.find((c) => c.key === activeCategory)?.en}</h2>
                <p className="mt-1 text-[14px] text-slate-500">{categoryConfig.find((c) => c.key === activeCategory)?.subtitle}</p>
              </div>
              <div className="hidden items-center gap-2 md:flex">
                <button className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-600">排序：默认 ▾</button>
                <button className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-600">◫</button>
              </div>
            </div>
            {filteredTerms.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-[14px] text-slate-500">没有找到相关术语</div>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {filteredTerms.map((t) => (
                  <button key={t.id} onClick={() => setSelectedTermId(t.id)} className={`relative rounded-2xl border p-4 text-left ${selectedTerm?.id === t.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                    {selectedTerm?.id === t.id ? <span className="absolute right-4 top-0 h-5 w-3 rounded-b-sm bg-blue-500" /> : null}
                    <div className="text-[36px] font-semibold leading-tight text-slate-900">{t.nameZh}</div>
                    <div className="text-[30px] leading-tight text-slate-500">{t.nameEn}</div>
                    <p className="mt-2 text-[14px] leading-6 text-slate-600">{t.oneLineDesc}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {t.tags.map((tag) => <span key={tag} className="rounded-xl bg-slate-100 px-2 py-1 text-[12px] text-slate-600">{tag}</span>)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-1 md:col-span-2">
            {selectedTerm ? (
              <>
                <div className="mb-3 flex items-start justify-between">
                  <h3 className="text-[42px] font-semibold leading-tight text-slate-900">{selectedTerm.nameZh} <span className="text-[36px] text-slate-500">{selectedTerm.nameEn}</span></h3>
                  <button className="rounded-xl border border-slate-200 px-3 py-2 text-slate-500">⌑</button>
                </div>
                <img src={selectedTerm.demoImage} alt={selectedTerm.nameZh} className="h-72 w-full rounded-2xl object-cover" />
                <div className="mt-4 space-y-3 text-[14px] text-slate-700">
                  <div className="grid grid-cols-[100px_1fr] gap-3">
                    <div className="font-semibold text-slate-900">术语解释</div>
                    <div className="leading-7">{selectedTerm.explanationZh}</div>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-3">
                    <div className="font-semibold text-slate-900">适用场景</div>
                    <div className="flex flex-wrap gap-2">{selectedTerm.scenesZh.map((s) => <span key={s} className="rounded-xl bg-blue-50 px-3 py-1 text-[12px] text-blue-600">{s}</span>)}</div>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-3">
                    <div className="font-semibold text-slate-900">中文提示词</div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 leading-6">{selectedTerm.promptZh}</div>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-3">
                    <div className="font-semibold text-slate-900">英文提示词</div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 leading-6">{selectedTerm.promptEn}</div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <button onClick={() => setSelectedTermIds((prev) => (prev.includes(selectedTerm.id) ? prev : [...prev, selectedTerm.id]))} className="rounded-xl bg-gradient-to-r from-blue-500 to-blue-400 px-3 py-2 text-[14px] text-white">+ 加入提示词</button>
                  <button onClick={() => copyText(selectedTerm.promptZh, 'zh')} className="rounded-xl border border-slate-200 px-3 py-2 text-[14px] text-slate-700">{copiedLabel === 'zh' ? '已复制' : '复制中文'}</button>
                  <button onClick={() => copyText(selectedTerm.promptEn, 'en')} className="rounded-xl border border-slate-200 px-3 py-2 text-[14px] text-slate-700">{copiedLabel === 'en' ? '已复制' : '复制英文'}</button>
                </div>
              </>
            ) : <div className="text-[14px] text-slate-500">请选择术语</div>}
          </section>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-blue-500">✧</span>
              <div>
                <h4 className="text-[30px] font-semibold leading-tight text-slate-900">Prompt Builder</h4>
                <p className="text-[13px] text-slate-500">选择术语，自动生成完整提示词</p>
              </div>
            </div>
            <span className="text-[13px] text-slate-400">收起 ^</span>
          </div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-medium text-slate-700">已选择术语</span>
            {selectedTerms.map((t) => <button key={t.id} onClick={() => removeTerm(t.id)} className="rounded-xl bg-slate-100 px-3 py-1.5 text-[14px] text-slate-700">{t.nameZh} ×</button>)}
          </div>
          <div className="grid gap-3 xl:grid-cols-[1fr_1fr_260px]">
            <button onClick={() => copyText(fullPromptZh, 'full-zh')} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-[14px] leading-7 text-slate-700">{fullPromptZh}</button>
            <button onClick={() => copyText(fullPromptEn, 'full-en')} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-[14px] leading-7 text-slate-700">{fullPromptEn}</button>
            <div className="grid gap-2">
              <button onClick={() => copyText(`${fullPromptZh}\n\n${fullPromptEn}`, 'full')} className="rounded-xl bg-gradient-to-r from-blue-500 to-blue-400 px-3 py-2 text-[14px] text-white">{copiedLabel === 'full' ? '已复制' : '复制完整提示词'}</button>
              <button onClick={() => setSelectedTermIds([])} className="rounded-xl border border-slate-200 px-3 py-2 text-[14px] text-slate-700">清空选择</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;

