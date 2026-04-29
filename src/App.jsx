import { useEffect, useMemo, useState } from 'react';

const BASE_PROMPT_ZH = '高质量专业视觉作品，主体明确，构图清晰，光影自然，细节丰富';
const BASE_PROMPT_EN =
  'high quality professional visual artwork, clear subject, strong composition, natural lighting, rich details';

const categoryConfig = [
  { key: '构图', en: 'Composition', icon: '◫', subtitle: '根据当前分类浏览并组合术语' },
  { key: '光线', en: 'Lighting', icon: '☼', subtitle: '理解光线的方向、质感与情绪表达' },
  { key: '镜头与景别', en: 'Lens & Shot', icon: '◎', subtitle: '选择焦段与景别，控制叙事距离' },
  { key: '色调', en: 'Color Tone', icon: '◌', subtitle: '通过色彩关系塑造画面氛围' },
  { key: '海报风格', en: 'Poster Style', icon: '◇', subtitle: '定义海报的版式语气与视觉类型' },
  { key: '画面质感', en: 'Texture', icon: '▣', subtitle: '打造画面颗粒、锐度与材质感' },
  { key: '场景与环境', en: 'Scene & Environment', icon: '⌂', subtitle: '建立环境语境与空间氛围' },
  { key: '运镜与视角', en: 'Camera Move', icon: '↔', subtitle: '通过镜头语言强化叙事表达' },
  { key: '风格技法', en: 'Style Techniques', icon: '✧', subtitle: '常见 AI 视觉技法集合' },
  { key: '后期控制', en: 'Post Control', icon: '◨', subtitle: '关键后期控制参数与视觉修正' },
  { key: '抽象表达', en: 'Abstract', icon: '∞', subtitle: '抽象叙事与概念型视觉表达' },
];

function term(id, category, nameZh, nameEn, oneLineDesc, tags, explanationZh, scenesZh, promptZh, promptEn, demoImage) {
  return {
    id,
    category,
    nameZh,
    nameEn,
    oneLineDesc,
    tags,
    explanationZh,
    scenesZh,
    promptZh,
    promptEn,
    demoImage,
  };
}

const terms = [
  term('comp-thirds', '构图', '三分法构图', 'Rule of Thirds', '将主体落在三分交点，画面更自然平衡。', ['通用', '叙事'], '通过九宫格让主体避开绝对中心，适合人物、风景与海报主视觉。', ['人像摄影', '城市街拍', '海报主视觉'], '三分法构图，主体位于三分交点，视觉节奏自然', 'rule of thirds composition, subject at intersections, naturally balanced framing', '/demo/composition/comp-centered_中心构图.png'),
  term('comp-negative', '构图', '负空间', 'Negative Space', '大面积留白让主体更突出，情绪更克制。', ['极简', '留白'], '通过留白制造呼吸感，适合品牌海报、封面图与极简摄影。', ['品牌海报', '艺术封面', '极简人像'], '负空间构图，大面积留白，主体比例较小但突出', 'negative space composition, large blank area, small but emphasized subject', '/demo/composition/space-A.png'),
  term('comp-leading', '构图', '引导线', 'Leading Lines', '利用道路、栏杆、建筑线条把视线带向主体。', ['空间', '动线'], '引导线能快速建立观看路径，适合建筑、街拍与旅行摄影。', ['建筑摄影', '街头人像', '旅行画面'], '引导线构图，线条汇聚主体，观看路径清晰', 'leading lines composition, lines converging toward the subject, clear visual path', '/demo/composition/comp-diagonal_对角线构图.png'),
  term('comp-frame', '构图', '框中框', 'Frame within Frame', '前景形成二次取景，增强层次与故事感。', ['层次', '故事'], '借助门窗、前景遮挡或建筑洞口形成自然边框，让主体更聚焦。', ['人像叙事', '建筑海报', '电影镜头'], '框中框构图，前景形成自然边框，空间层次明显', 'frame within frame composition, natural foreground framing, layered depth', '/demo/composition/comp-foreground-occlusion_前景遮挡构图.png'),
  term('comp-whitespace', '构图', '留白平衡', 'Whitespace Balance', '控制主体与空白比例，适合版式型画面。', ['版式', '平衡'], '留白平衡强调视觉秩序，常用于时尚封面与品牌广告。', ['时尚海报', '杂志封面', '品牌 KV'], '留白平衡构图，主体与空白比例协调，版式感强', 'whitespace balance composition, harmonious subject-to-space ratio, strong editorial layout', '/demo/composition/comp-whitespace-balance_留白平衡构图.png'),

  term('light-rembrandt', '光线', '伦勃朗光', 'Rembrandt Lighting', '面部一侧受光，另一侧形成经典三角亮区。', ['人像', '经典布光', '电影感'], '适合成熟、沉稳、电影感人物塑造，明暗关系明确。', ['人像摄影', '电影海报', '艺术肖像', '情绪片'], '伦勃朗光，电影感人像，面部一侧受光，另一侧柔和阴影', 'Rembrandt lighting, cinematic portrait, one side illuminated, soft shadow on the other side', '/demo/lighting/people-伦勃朗.png'),
  term('light-back', '光线', '逆光', 'Backlighting', '光源位于主体后方，边缘轮廓会被点亮。', ['轮廓', '氛围感', '戏剧性'], '逆光能制造层次与空气感，适合风景人像与剧情感画面。', ['风景人像', '广告视觉', '情绪海报'], '逆光布光，主体轮廓清晰，空气感强，层次分明', 'backlighting setup, crisp subject rim, atmospheric depth, layered scene', '/demo/lighting/people-逆光.png'),
  term('light-rim', '光线', '轮廓光', 'Rim Light', '边缘高光帮助主体从背景中分离出来。', ['分离背景', '立体感'], '适合暗背景和高反差人物，强化边缘线条与立体感。', ['棚拍肖像', '角色海报', '产品视觉'], '轮廓光，边缘高光分离背景，主体立体感更强', 'rim light, edge highlights separating subject from background, stronger dimensionality', '/demo/lighting/people-轮廓.png'),
  term('light-soft', '光线', '柔和侧光', 'Soft Side Light', '柔和侧向光线让皮肤与阴影过渡更自然。', ['自然', '立体感', '柔和'], '适合写真人像与商业肖像，能兼顾细节和高级感。', ['写真', '商业人像', '生活方式'], '柔和侧光，阴影过渡平滑，肤质自然，人物立体', 'soft side lighting, smooth shadow transition, natural skin texture, dimensional portrait', '/demo/lighting/people-柔光.png'),
  term('light-cinematic', '光线', '电影感光影', 'Cinematic Lighting', '强化明暗对比与空间层次，服务叙事情绪。', ['电影感', '高对比', '氛围'], '通过局部照明和明确的阴影组织，制造剧情张力。', ['角色海报', '剧情封面', '品牌短片'], '电影感光影，对比鲜明，氛围浓郁，层次丰富', 'cinematic lighting, strong contrast, rich atmosphere, layered tonal separation', '/demo/lighting/people-电影.png'),

  term('lens-85', '镜头与景别', '85mm 人像镜头', '85mm Portrait Lens', '背景压缩明显，人物更突出。', ['人像', '压缩感'], '适合半身和近景人像，五官比例自然，背景不抢主体。', ['商业人像', '写真', '角色海报'], '85mm 人像镜头，背景压缩，人物主体突出', '85mm portrait lens, compressed background, emphasized subject', '/demo/lens-shot/lens-85mm-portrait_85mm人像镜头.png'),
  term('lens-24', '镜头与景别', '24mm 广角', '24mm Wide Angle', '环境信息丰富，透视感强。', ['环境', '空间'], '适合交代人物与环境关系，也适合建筑和街头场景。', ['建筑空间', '城市街拍', '旅行海报'], '24mm 广角镜头，环境信息丰富，透视感明显', '24mm wide-angle lens, rich environmental context, strong perspective', '/demo/lens-shot/lens-24mm-wide-angle_24mm广角.png'),
  term('lens-shallow', '镜头与景别', '浅景深', 'Shallow Depth of Field', '背景虚化明显，注意力集中在主体。', ['虚化', '聚焦'], '最常见的专业摄影语言之一，适合人物、产品和静物。', ['人像特写', '产品广告', '花草静物'], '浅景深，背景虚化明显，主体清晰突出', 'shallow depth of field, pronounced background blur, sharp subject focus', '/demo/lens-shot/dof-shallow_浅景深-v2.png'),
  term('lens-closeup', '镜头与景别', '特写', 'Close-up Shot', '强化表情、质感与局部细节。', ['细节', '情绪'], '特写适合表现人物神情、材质和关键叙事细节。', ['角色海报', '剧情镜头', '产品细节'], '特写镜头，主体占比高，表情与细节清晰', 'close-up shot, high subject ratio, sharp emotional details', '/demo/lens-shot/shot-close-up_特写景别.png'),
  term('lens-medium', '镜头与景别', '中景', 'Medium Shot', '兼顾人物动作与环境信息。', ['叙事', '平衡'], '中景是最稳定的叙事景别，适合海报、封面和角色说明图。', ['人物采访', '剧情海报', '角色设定'], '中景构图，人物动作清晰，环境信息适中', 'medium shot composition, clear character action, balanced environment context', '/demo/lens-shot/shot-medium_中景.png'),

  term('tone-low', '色调', '低饱和色调', 'Low Saturation', '克制配色让画面更高级、干净。', ['高级感', '克制'], '弱化高饱和色彩后，构图与光影会更容易成为重点。', ['品牌视觉', '时尚海报', '建筑摄影'], '低饱和色调，配色克制，画面干净高级', 'low saturation color grading, restrained palette, clean premium visual', '/demo/color-tone/color-低饱和.png'),
  term('tone-teal-orange', '色调', '橙青对比', 'Teal Orange', '经典电影感冷暖对比色调。', ['电影感', '反差'], '青色阴影与橙色高光形成强对比，是商业视觉常见方案。', ['电影海报', '角色封面', '商业大片'], '橙青色调，冷暖对比明确，电影感强', 'teal and orange grading, strong warm-cool contrast, cinematic look', '/demo/color-tone/color-橙青.png'),
  term('tone-moody', '色调', '暗调氛围', 'Moody Tone', '压低整体亮度，氛围更沉浸。', ['氛围', '情绪'], '暗调适合夜景、悬疑、独立电影和情绪向视觉。', ['夜景海报', '悬疑视觉', '情绪写真'], '暗调氛围，低亮度高情绪，细节保留', 'moody tone, low-key exposure, emotional atmosphere with preserved details', '/demo/color-tone/color-暗调氛围.png'),
  term('tone-cool', '色调', '冷净蓝调', 'Cool Blue Tone', '冷色倾向带来理性与现代感。', ['冷调', '清爽'], '适合科技、都市、未来感以及洁净型商业画面。', ['科技海报', '城市夜景', '品牌广告'], '冷净蓝调，现代感强，画面理性清爽', 'cool blue tone, rational and modern mood, clean visual feeling', '/demo/color-tone/color-冷净蓝调.png'),
  term('tone-film-warm', '色调', '胶片暖调', 'Warm Film Tone', '暖色偏移制造怀旧与生活温度。', ['复古', '温暖'], '适合生活方式、纪实叙事和人文气质画面。', ['纪实人像', '生活方式', '品牌短片'], '胶片暖调，怀旧温暖，色彩柔和', 'warm film tone, nostalgic warmth, soft color response', '/demo/color-tone/color-胶片暖.png'),

  term('poster-editorial', '海报风格', '杂志封面风', 'Editorial Cover', '人物视觉与版式留白结合，时尚感强。', ['时尚', '品牌'], '强调主体造型、构图秩序和标题留位，适合封面型海报。', ['时尚海报', '品牌封面', '专题人物'], '杂志封面风，时尚版式，人物主体高级', 'editorial cover style, fashion layout, premium portrait focal point', '/demo/poster-style/poster-editorial_杂志封面风.png'),
  term('poster-luxury', '海报风格', '奢侈品广告风', 'Luxury Ad Style', '精致材质、高级留白、品牌感强。', ['高端', '精致'], '适合珠宝、美妆、腕表和高端品牌视觉表达。', ['珠宝视觉', '美妆广告', '品牌海报'], '奢侈品广告风，精致光泽，留白高级，质感突出', 'luxury ad style, refined gloss, premium whitespace, material-rich presentation', '/demo/poster-style/poster-luxury_奢侈品广告风.png'),
  term('poster-future', '海报风格', '未来科技风', 'Futuristic Tech', '冷色、高对比与数字感元素更具冲击。', ['科技', '未来'], '适合发布会主视觉、数字产品、概念海报。', ['发布会海报', '科技品牌', '数字艺术'], '未来科技风海报，冷色霓虹，高对比，科技质感', 'futuristic tech poster, cool neon tones, high contrast, tech aesthetic', '/demo/poster-style/poster-futuristic-tech_未来科技风.png'),
  term('poster-graffiti', '海报风格', '街头涂鸦风', 'Street Graffiti', '色彩直接、节奏粗粝，年轻化很强。', ['街头', '潮流'], '常见于音乐、潮流品牌和青年活动视觉。', ['音乐海报', '潮流活动', '年轻品牌'], '街头涂鸦风海报，色彩强烈，质感粗粝，潮流表达', 'street graffiti poster, bold colors, gritty textures, youth culture energy', '/demo/poster-style/poster-street-graffiti_街头涂鸦风.png'),
  term('poster-anime', '海报风格', '动漫海报风', 'Anime Poster', '角色中心、色彩明快、叙事直接。', ['动漫', '角色'], '适合角色设定、番剧海报和二次元商业视觉。', ['角色设定', '番剧宣传', '二次元海报'], '动漫海报风，角色中心构图，色彩明快，叙事清晰', 'anime poster style, character-centric composition, vivid colors, clear narrative', '/demo/poster-style/poster-anime_动漫海报风.png'),

  term('texture-sharp', '画面质感', '超清锐利', 'Ultra Sharp', '边缘干净，细节密度高。', ['商业', '锐利'], '适合电商主图、产品广告和科技类视觉，强调清晰度。', ['产品广告', '电商主图', '科技视觉'], '超清锐利质感，细节密度高，边缘干净', 'ultra sharp texture, dense details, clean edges', '/demo/texture/texture-ultra-sharp_超清锐利.png'),
  term('texture-grain', '画面质感', '彩噪颗粒', 'Chromatic Grain', '颗粒噪点增加复古与电影质地。', ['颗粒', '复古'], '颗粒感会让画面更像胶片扫描，适合文艺和叙事向作品。', ['文艺海报', '剧情封面', '独立影像'], '彩噪颗粒质感，复古电影氛围，细节略粗粝', 'chromatic grain texture, vintage cinematic mood, slightly gritty details', '/demo/texture/texture-chromatic-noise_彩噪质感.png'),
  term('texture-glossy', '画面质感', '高光泽质感', 'Glossy Surface', '反射丰富，商业质感强。', ['光泽', '高端'], '适合美妆、珠宝、3D 产品视觉等需要高亮面反射的场景。', ['美妆广告', '产品展示', '商业海报'], '高光泽质感，反射丰富，整体精致高级', 'glossy surface texture, rich reflections, refined premium finish', '/demo/texture/texture-glossy_高光泽质感.png'),
  term('texture-canvas', '画面质感', '画布纹理', 'Canvas Texture', '让画面更像艺术印刷或手作作品。', ['艺术', '手作'], '适合插画、展览海报和文化类创意项目。', ['艺术海报', '展览视觉', '文创封面'], '画布纹理，细腻纤维感，艺术手作气质', 'canvas texture, delicate fiber surface, handcrafted artistic mood', '/demo/texture/texture-canvas_画布纹理.png'),
  term('texture-paper', '画面质感', '旧纸纹理', 'Vintage Paper', '做旧肌理带来时间感和历史气质。', ['复古', '时间感'], '适合历史、文化、复古品牌和纪念性海报。', ['历史海报', '文化视觉', '复古宣传'], '旧纸纹理，纸张老化肌理明显，怀旧气息强', 'vintage paper texture, aged paper surface, nostalgic atmosphere', '/demo/texture/texture-vintage-paper_旧纸纹理.png'),

  term('scene-rooftop', '场景与环境', '城市天台', 'City Rooftop', '都市层次与留白并存，气质现代。', ['城市', '时尚'], '适合都市时尚、品牌写真与夜景角色图。', ['街头时尚', '城市海报', '品牌拍摄'], '城市天台场景，城市层次清晰，现代感强', 'city rooftop scene, layered urban backdrop, strong modern mood', '/demo/scene-env/scene-city-rooftop_城市天台.png'),
  term('scene-desert', '场景与环境', '沙漠日落', 'Desert Sunset', '广阔空间与暖色天光带来史诗感。', ['风景', '史诗'], '适合概念大图、旅行广告与角色远景海报。', ['旅行海报', '概念大片', '人物远景'], '沙漠日落场景，暖色天光，空间辽阔，史诗感强', 'desert sunset scene, warm sky light, vast space, epic mood', '/demo/scene-env/scene-desert-sunset_沙漠日落.png'),
  term('scene-fog', '场景与环境', '雾林场景', 'Forest Fog', '雾气让空间层次与神秘感更明显。', ['氛围', '神秘'], '适合悬疑、奇幻、疗愈自然或宠物森林主题。', ['奇幻海报', '自然摄影', '情绪风景'], '雾林场景，空气透视明显，神秘安静', 'forest fog scene, strong atmospheric perspective, quiet mysterious mood', '/demo/scene-env/scene-forest-fog_雾林场景.png'),
  term('scene-studio', '场景与环境', '极简影棚', 'Minimal Studio', '背景干净，主体控制力最强。', ['简洁', '商业'], '适合产品海报、人物设定和高可控商业视觉。', ['产品广告', '商业肖像', '角色设定'], '极简影棚场景，背景纯净，主体控制明确', 'minimal studio scene, clean backdrop, highly controlled subject presentation', '/demo/scene-env/scene-minimal-studio_极简影棚.png'),
  term('scene-architecture', '场景与环境', '现代建筑空间', 'Modern Architecture', '干净线条和空间秩序很适合高级商业图。', ['建筑', '秩序'], '适合时尚、科技与极简品牌视觉，强调结构感。', ['品牌广告', '建筑视觉', '时尚海报'], '现代建筑空间，线条秩序清晰，空间感强', 'modern architectural space, clean linear order, strong spatial clarity', '/demo/scene-env/scene-modern-architecture_现代建筑空间.png'),

  term('move-push', '运镜与视角', '推进镜头', 'Dolly In', '向主体推进，强调情绪和压迫感。', ['戏剧性', '聚焦'], '适合角色心理变化、发现瞬间和情绪递进画面。', ['剧情海报', '角色镜头', '短片封面'], '推进镜头，视线向主体收拢，情绪更集中', 'dolly-in camera move, focus tightening toward the subject, heightened emotion', '/demo/camera-move/move-dolly-in_推进镜头.png'),
  term('move-pull', '运镜与视角', '拉远镜头', 'Dolly Out', '从主体撤开，强调孤独、空间和信息量。', ['空间', '疏离'], '适合结尾感、人物渺小感或环境压迫感的表达。', ['剧情海报', '风景人像', '情绪片'], '拉远镜头，主体与环境关系逐渐显现，空间更开阔', 'dolly-out camera move, growing subject-environment relationship, wider spatial feeling', '/demo/camera-move/move-dolly-out_拉远镜头.png'),
  term('move-pan', '运镜与视角', '横摇镜头', 'Pan Shot', '横向移动视野，适合交代环境或追随动作。', ['叙事', '移动'], '适合街景、运动、群像和空间导览感画面。', ['城市街景', '活动海报', '动作镜头'], '横摇镜头，视野横向展开，环境信息逐步进入画面', 'pan shot, horizontal reveal, environment information unfolding across the frame', '/demo/camera-move/move-pan_横摇镜头.png'),
  term('move-tilt', '运镜与视角', '上仰镜头', 'Tilt Up', '从低向上看，更容易制造力量感。', ['力量', '仰视'], '适合角色登场、建筑壮观感和海报英雄视角。', ['角色海报', '建筑大片', '英雄画面'], '上仰镜头，视角偏低，主体更有力量与存在感', 'tilt-up perspective, low viewing angle, stronger presence and power', '/demo/camera-move/move-tilt-up_上仰镜头.png'),
  term('move-handheld', '运镜与视角', '手持晃动感', 'Handheld Feel', '带轻微不稳定感，真实与现场感更强。', ['纪实', '真实'], '适合街头、纪录片风、战地感和抓拍类视觉。', ['纪实摄影', '街头剧情', '现场海报'], '手持晃动感，轻微不稳定，现场真实感强', 'handheld feel, slight instability, strong documentary realism', '/demo/camera-move/move-handheld_手持晃动感.png'),

  term('style-double', '风格技法', '双重曝光', 'Double Exposure', '两层画面叠加，形成记忆与概念感。', ['叠加', '概念'], '适合情绪海报、人物故事和品牌概念图。', ['概念海报', '艺术肖像', '品牌创意'], '双重曝光，人物与场景叠加，概念感强', 'double exposure, layered person and scene, strong conceptual mood', '/demo/style/style-双重曝光.png'),
  term('style-motion-blur', '风格技法', '动感拖影', 'Motion Blur', '拖影增加速度感和情绪流动。', ['速度', '动态'], '适合运动、都市夜色、舞蹈和情绪化人像。', ['运动海报', '夜景街拍', '舞蹈视觉'], '动感拖影，运动轨迹明显，速度感强', 'motion blur effect, visible movement trails, strong sense of speed', '/demo/style/style-动感拖影.png'),
  term('style-soft-glow', '风格技法', '柔焦辉光', 'Soft Glow', '高光扩散让画面更梦幻柔和。', ['梦幻', '柔焦'], '适合少女感、人像海报、浪漫主题和轻复古风。', ['写真人像', '浪漫海报', '梦幻封面'], '柔焦辉光，高光轻微扩散，画面柔软梦幻', 'soft glow effect, slight highlight bloom, dreamy and gentle image', '/demo/style/style-柔焦辉光.png'),
  term('style-film', '风格技法', '胶片质感', 'Film Look', '颗粒、偏色和反差更像真实胶片。', ['胶片', '怀旧'], '适合纪实、人文、剧情海报和生活方式摄影。', ['纪实人像', '剧情封面', '生活方式'], '胶片质感，细腻颗粒，色彩轻微偏移，怀旧氛围', 'film look, subtle grain, slight color shift, nostalgic atmosphere', '/demo/style/style-胶片.png'),
  term('style-surreal', '风格技法', '超现实拼接', 'Surreal Composite', '不合理的空间组合形成强烈视觉冲突。', ['超现实', '冲击'], '适合概念型海报、艺术广告和强表达欲作品。', ['艺术海报', '品牌创意', '概念视觉'], '超现实拼接，空间关系错位，梦境感强', 'surreal composite, distorted spatial logic, dreamlike impact', '/demo/style/style-超现实拼接.png'),

  term('post-selective', '后期控制', '选择性色彩', 'Selective Color', '局部高饱和色强化焦点。', ['焦点', '强调'], '通过局部保留颜色，快速建立视觉记忆点。', ['广告海报', '社媒封面', '品牌视觉'], '选择性色彩处理，局部高饱和，焦点明确', 'selective color grading, saturated accents, clear focal point', '/demo/color-tone/post-选择性色彩.png'),
  term('post-vignette', '后期控制', '暗角控制', 'Vignette Control', '边缘压暗帮助视线回到中心。', ['聚焦', '氛围'], '适合人物、产品和情绪向海报，能快速收紧注意力。', ['人像摄影', '电影海报', '产品视觉'], '暗角控制，边缘轻微压暗，视觉聚焦中心', 'vignette control, subtly darkened edges, center-focused attention', '/demo/color-tone/post-暗角控制.png'),
  term('post-sharpen', '后期控制', '局部锐化', 'Local Sharpening', '只强化关键区域，避免整体发硬。', ['细节', '清晰'], '常用于眼睛、产品边缘、文字载体和重点区域处理。', ['人物精修', '商业修图', '产品广告'], '局部锐化，关键区域细节清晰，整体自然', 'local sharpening on key areas, crisp details with natural global rendering', '/demo/color-tone/post-局部锐化.png'),
  term('post-halation', '后期控制', '胶片晕光', 'Film Halation', '高光边缘晕散，复古电影味更强。', ['胶片', '复古'], '常见于夜景、灯光、车灯和高亮边缘区域。', ['夜景人像', '剧情海报', '复古画面'], '胶片晕光，高光边缘轻微泛光，电影感增强', 'film halation, subtle highlight bloom, enhanced cinematic vibe', '/demo/color-tone/post-胶片晕光.png'),
  term('post-dehaze', '后期控制', '去雾增强', 'Dehaze', '提升通透度与中远景层次。', ['通透', '层次'], '对风光、建筑和大场景画面非常有效，能恢复立体空间。', ['风景摄影', '建筑视觉', '城市景观'], '去雾增强，画面通透，远近层次更清晰', 'dehaze enhancement, improved clarity, clearer near-to-far depth layers', '/demo/color-tone/post-去雾增强.png'),

  term('abs-space', '抽象表达', '超现实空间错位', 'Spatial Dislocation', '打破透视逻辑，制造梦境冲突。', ['梦境', '错位'], '适合概念海报、艺术肖像和强创意品牌视觉。', ['概念海报', '艺术摄影', '品牌创意'], '超现实空间错位，透视关系打破，冲击感强', 'surreal spatial dislocation, broken perspective logic, high impact', '/demo/abstract/abs-超现实空间错位.png'),
  term('abs-memory', '抽象表达', '记忆碎片化', 'Fragmented Memory', '切片重叠模拟记忆残片与回闪。', ['记忆', '情绪'], '适合人物心理、剧情封面与诗意海报。', ['剧情海报', '艺术肖像', '概念短片'], '记忆碎片化表达，画面切片重叠，情绪残影明显', 'fragmented memory expression, layered sliced frames, emotional afterimage', '/demo/abstract/abs-记忆碎片化.png'),
  term('abs-symbol', '抽象表达', '符号隐喻', 'Symbolic Metaphor', '用具象物件承载抽象情绪。', ['符号', '叙事'], '通过一两个关键物件建立可解读的多层含义。', ['文化海报', '品牌叙事', '艺术概念'], '符号隐喻表达，抽象情绪具象化，叙事多层', 'symbolic metaphor expression, embodied abstract emotions, multilayer narrative', '/demo/abstract/abs-符号隐喻.png'),
  term('abs-psychedelic', '抽象表达', '迷幻波纹', 'Psychedelic Waves', '高饱和与扭曲渐层带来感官冲击。', ['迷幻', '冲击'], '适合音乐、数字艺术、潮流视觉和实验海报。', ['音乐封面', '数字艺术', '潮流海报'], '迷幻波纹表达，高饱和扭曲渐层，感官冲击强', 'psychedelic waves, saturated distorted gradients, intense sensory impact', '/demo/abstract/abs-迷幻波纹.png'),
  term('abs-void', '抽象表达', '极简虚空', 'Minimal Void', '近乎空白的画面强调存在感与孤独感。', ['极简', '哲思'], '适合展览海报、艺术书封和偏冷静的概念画面。', ['展览视觉', '艺术海报', '独立创作'], '极简虚空表达，接近空白构图，孤独与存在并置', 'minimal void expression, near-empty composition, solitude and presence juxtaposition', '/demo/abstract/abs-极简虚空.png'),
];

const fallbackImage = '/demo/lighting/people-柔光.png';

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]">
      <rect x="9" y="9" width="10" height="10" rx="2" />
      <path d="M6 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-[18px] w-[18px]">
      <path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3-6 3V5a1 1 0 0 1 1-1z" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    </svg>
  );
}

async function copyText(text) {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

function App() {
  const [activeCategory, setActiveCategory] = useState('光线');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTermId, setSelectedTermId] = useState('');
  const [selectedTermIds, setSelectedTermIds] = useState([
    'light-rembrandt',
    'lens-85',
    'lens-shallow',
    'tone-low',
    'poster-editorial',
  ]);
  const [copiedLabel, setCopiedLabel] = useState('');

  const activeCategoryMeta = categoryConfig.find((item) => item.key === activeCategory);

  const filteredTerms = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return terms.filter((item) => {
      if (item.category !== activeCategory) return false;
      if (!query) return true;

      const haystack = [
        item.nameZh,
        item.nameEn,
        item.oneLineDesc,
        item.tags.join(' '),
        item.explanationZh,
        item.scenesZh.join(' '),
        item.promptZh,
        item.promptEn,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    setSelectedTermId(filteredTerms[0]?.id ?? '');
  }, [activeCategory, filteredTerms]);

  useEffect(() => {
    if (!copiedLabel) return undefined;
    const timer = window.setTimeout(() => setCopiedLabel(''), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedLabel]);

  const selectedTerm =
    filteredTerms.find((item) => item.id === selectedTermId) ?? filteredTerms[0] ?? null;

  const selectedTerms = selectedTermIds
    .map((id) => terms.find((item) => item.id === id))
    .filter(Boolean);

  const fullPromptZh = selectedTerms.length
    ? `${BASE_PROMPT_ZH}，${selectedTerms.map((item) => item.promptZh).join('，')}`
    : BASE_PROMPT_ZH;

  const fullPromptEn = selectedTerms.length
    ? `${BASE_PROMPT_EN}, ${selectedTerms.map((item) => item.promptEn).join(', ')}`
    : BASE_PROMPT_EN;

  const handleAddTerm = (id) => {
    setSelectedTermIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRemoveTerm = (id) => {
    setSelectedTermIds((prev) => prev.filter((item) => item !== id));
  };

  const handleClearTerms = () => {
    setSelectedTermIds([]);
  };

  const handleCopy = async (text, label) => {
    try {
      await copyText(text);
      setCopiedLabel(label);
    } catch (error) {
      console.error('copy failed', error);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f6f8fb_0%,#eef2f7_100%)] px-3 py-4 text-slate-800 sm:px-4 lg:px-6 lg:py-6">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 lg:gap-5">
        <header className="rounded-[30px] border border-white/80 bg-white/92 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur sm:p-6 xl:px-7 xl:py-6">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_660px] xl:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[18px] bg-gradient-to-br from-blue-500 to-blue-400 text-white shadow-[0_10px_24px_rgba(59,130,246,0.25)]">
                <SparkIcon />
              </div>
              <div className="min-w-0">
                <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-slate-950 sm:text-[34px] xl:text-[38px]">
                  AI 图像专业词汇可视化词典
                </h1>
                <p className="mt-1 text-[17px] text-slate-500 sm:text-[18px] xl:text-[19px]">
                  把专业视觉语言，变成 AI 能听懂的提示词
                </p>
              </div>
            </div>

            <label className="flex h-[62px] items-center gap-3 rounded-[22px] border border-slate-200 bg-white px-5 shadow-inner shadow-slate-50">
              <span className="text-slate-400">
                <SearchIcon />
              </span>
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="搜索：逆光、浅景深、电影感、双重曝光……"
                className="w-full bg-transparent text-[16px] text-slate-700 outline-none placeholder:text-slate-400"
              />
              <span className="hidden text-slate-400 sm:block">
                <SearchIcon />
              </span>
            </label>
          </div>
        </header>

        <main className="grid gap-4 xl:grid-cols-[270px_minmax(0,1fr)_600px] xl:items-start">
          <aside className="rounded-[30px] border border-white/80 bg-white/92 p-4 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur">
            <div className="flex gap-3 overflow-x-auto pb-2 md:pb-1 xl:grid xl:grid-cols-1 xl:overflow-visible xl:pb-0">
              {categoryConfig.map((category) => {
                const isActive = category.key === activeCategory;

                return (
                  <button
                    key={category.key}
                    onClick={() => setActiveCategory(category.key)}
                    className={`flex min-w-max items-center justify-between gap-4 rounded-[18px] border px-4 py-3.5 text-left transition xl:min-w-0 ${
                      isActive
                        ? 'border-transparent bg-gradient-to-r from-blue-500 to-blue-400 text-white shadow-[0_12px_28px_rgba(59,130,246,0.28)]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-[17px]">
                      <span className="text-[18px]">{category.icon}</span>
                      <span className="whitespace-nowrap">{category.key}</span>
                    </span>
                    <span className={`text-sm ${isActive ? 'text-white/90' : 'text-slate-400'}`}>›</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-[22px] border border-slate-200 bg-[linear-gradient(180deg,#fbfdff_0%,#f7f9fc_100%)] p-5">
              <div className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
                <span className="text-blue-500">◔</span>
                使用小贴士
              </div>
              <p className="mt-3 text-[14px] leading-7 text-slate-500">
                点击术语卡片查看详情，加入提示词后会在底部自动组合完整 Prompt。
              </p>
              <button className="mt-4 text-[14px] font-medium text-blue-500">查看新手指南 →</button>
            </div>
          </aside>

          <div className="grid gap-4 xl:contents">
            <section className="rounded-[30px] border border-white/80 bg-white/92 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[26px] font-semibold tracking-[-0.03em] text-slate-950 sm:text-[30px]">
                    {activeCategory} · {activeCategoryMeta?.en}
                  </h2>
                  <p className="mt-1 text-[15px] text-slate-500">{activeCategoryMeta?.subtitle}</p>
                </div>

                <div className="hidden items-center gap-2 lg:flex">
                  <button className="rounded-[16px] border border-slate-200 bg-slate-50 px-4 py-2.5 text-[14px] text-slate-600">
                    排序：默认
                  </button>
                  <button className="rounded-[16px] border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[14px] text-slate-600">
                    ◫
                  </button>
                </div>
              </div>

              {filteredTerms.length === 0 ? (
                <div className="flex min-h-[340px] items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-slate-50/60 text-[15px] text-slate-500">
                  没有找到相关术语
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredTerms.map((item) => {
                    const isSelected = item.id === selectedTerm?.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedTermId(item.id)}
                        className={`relative rounded-[24px] border p-5 text-left transition ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/55 shadow-[0_14px_28px_rgba(59,130,246,0.12)]'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                        }`}
                      >
                        {isSelected ? <span className="absolute right-6 top-0 h-6 w-3 rounded-b-sm bg-blue-500" /> : null}
                        <div className="pr-4">
                          <div className="text-[19px] font-semibold leading-tight text-slate-950 sm:text-[20px]">
                            {item.nameZh}
                          </div>
                          <div className="mt-1 text-[15px] leading-6 text-slate-500">{item.nameEn}</div>
                        </div>
                        <p className="mt-4 text-[14px] leading-7 text-slate-600">{item.oneLineDesc}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {item.tags.map((tag) => (
                            <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-[12px] text-slate-600">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-[30px] border border-white/80 bg-white/92 p-5 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur sm:p-6">
              {selectedTerm ? (
                <>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <h3 className="text-[28px] font-semibold tracking-[-0.03em] text-slate-950 sm:text-[32px]">
                      {selectedTerm.nameZh} <span className="font-medium text-slate-500">{selectedTerm.nameEn}</span>
                    </h3>
                    <button className="rounded-[16px] border border-slate-200 p-3 text-slate-500">
                      <BookmarkIcon />
                    </button>
                  </div>

                  <img
                    src={selectedTerm.demoImage || fallbackImage}
                    alt={selectedTerm.nameZh}
                    className="h-[255px] w-full rounded-[24px] object-cover sm:h-[320px]"
                    onError={(event) => {
                      event.currentTarget.src = fallbackImage;
                    }}
                  />

                  <div className="mt-5 space-y-4">
                    <div className="grid gap-2 sm:grid-cols-[88px_1fr] sm:items-start">
                      <div className="text-[15px] font-semibold text-slate-900">术语解释</div>
                      <div className="text-[15px] leading-8 text-slate-600">{selectedTerm.explanationZh}</div>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-[88px_1fr] sm:items-start">
                      <div className="text-[15px] font-semibold text-slate-900">适用场景</div>
                      <div className="flex flex-wrap gap-2">
                        {selectedTerm.scenesZh.map((scene) => (
                          <span key={scene} className="rounded-full bg-blue-50 px-3 py-1 text-[12px] text-blue-600">
                            {scene}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-[88px_1fr] sm:items-start">
                      <div className="text-[15px] font-semibold text-slate-900">中文提示词</div>
                      <button
                        onClick={() => handleCopy(selectedTerm.promptZh, 'detail-zh')}
                        className="flex items-start justify-between gap-3 rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-left text-[15px] leading-7 text-slate-600"
                      >
                        <span>{selectedTerm.promptZh}</span>
                        <span className="mt-1 shrink-0 text-slate-400">
                          <CopyIcon />
                        </span>
                      </button>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-[88px_1fr] sm:items-start">
                      <div className="text-[15px] font-semibold text-slate-900">英文提示词</div>
                      <button
                        onClick={() => handleCopy(selectedTerm.promptEn, 'detail-en')}
                        className="flex items-start justify-between gap-3 rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-left text-[15px] leading-7 text-slate-600"
                      >
                        <span>{selectedTerm.promptEn}</span>
                        <span className="mt-1 shrink-0 text-slate-400">
                          <CopyIcon />
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <button
                      onClick={() => handleAddTerm(selectedTerm.id)}
                      className="flex items-center justify-center gap-2 rounded-[16px] bg-gradient-to-r from-blue-500 to-blue-400 px-4 py-3 text-[15px] font-medium text-white shadow-[0_12px_28px_rgba(59,130,246,0.25)]"
                    >
                      <PlusIcon />
                      加入提示词
                    </button>
                    <button
                      onClick={() => handleCopy(selectedTerm.promptZh, 'button-zh')}
                      className="rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-700"
                    >
                      {copiedLabel === 'button-zh' ? '已复制' : '复制中文'}
                    </button>
                    <button
                      onClick={() => handleCopy(selectedTerm.promptEn, 'button-en')}
                      className="rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-700"
                    >
                      {copiedLabel === 'button-en' ? '已复制' : '复制英文'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex min-h-[300px] items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-slate-50/60 text-[15px] text-slate-500">
                  当前分类暂无可查看内容
                </div>
              )}
            </section>
          </div>
        </main>

        <section className="rounded-[30px] border border-white/80 bg-white/92 p-4 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-3">
              <div className="pt-1 text-blue-500">
                <SparkIcon />
              </div>
              <div>
                <h4 className="text-[28px] font-semibold tracking-[-0.03em] text-slate-950">Prompt Builder</h4>
                <p className="text-[14px] text-slate-500">选择术语，自动生成完整提示词</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[15px] font-medium text-slate-700">已选择术语</span>
              {selectedTerms.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleRemoveTerm(item.id)}
                  className="rounded-[14px] bg-slate-100 px-3 py-1.5 text-[14px] text-slate-700"
                >
                  {item.nameZh} ×
                </button>
              ))}
              <button className="rounded-[14px] border border-slate-200 bg-white px-3 py-1.5 text-[18px] text-slate-600">
                +
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 xl:grid-cols-[1fr_1fr_220px]">
            <div className="rounded-[22px] border border-slate-200 bg-white p-4">
              <div className="mb-2 text-[15px] font-semibold text-slate-800">中文提示词（自动组合）</div>
              <div className="flex items-start justify-between gap-3">
                <p className="text-[15px] leading-8 text-slate-600">{fullPromptZh}</p>
                <button onClick={() => handleCopy(fullPromptZh, 'full-zh')} className="mt-1 shrink-0 text-slate-400">
                  <CopyIcon />
                </button>
              </div>
            </div>

            <div className="rounded-[22px] border border-slate-200 bg-white p-4">
              <div className="mb-2 text-[15px] font-semibold text-slate-800">英文提示词（自动组合）</div>
              <div className="flex items-start justify-between gap-3">
                <p className="text-[15px] leading-8 text-slate-600">{fullPromptEn}</p>
                <button onClick={() => handleCopy(fullPromptEn, 'full-en')} className="mt-1 shrink-0 text-slate-400">
                  <CopyIcon />
                </button>
              </div>
            </div>

            <div className="grid gap-3">
              <button
                onClick={() => handleCopy(`${fullPromptZh}\n\n${fullPromptEn}`, 'full-both')}
                className="rounded-[16px] bg-gradient-to-r from-blue-500 to-blue-400 px-4 py-3 text-[15px] font-medium text-white shadow-[0_12px_28px_rgba(59,130,246,0.25)]"
              >
                {copiedLabel === 'full-both' ? '已复制' : '复制完整提示词'}
              </button>
              <button
                onClick={handleClearTerms}
                className="rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-700"
              >
                清空选择
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
