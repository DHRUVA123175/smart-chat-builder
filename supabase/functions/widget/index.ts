import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);

  // GET /widget?id=CHATBOT_ID → serve widget JS
  if (req.method === "GET" && url.searchParams.has("id")) {
    const chatbotId = url.searchParams.get("id")!;
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: bot } = await supabase
      .from("chatbots")
      .select("name, brand_color, system_prompt, tone, is_live")
      .eq("id", chatbotId)
      .single();

    if (!bot || !bot.is_live) {
      return new Response("// Chatbot not found or offline", {
        headers: { ...corsHeaders, "Content-Type": "application/javascript" },
      });
    }

    const chatEndpoint = `${supabaseUrl}/functions/v1/widget-chat`;
    const widgetJS = generateWidgetJS(chatbotId, bot.name, bot.brand_color || "#6366f1", chatEndpoint, supabaseKey);
    return new Response(widgetJS, {
      headers: { ...corsHeaders, "Content-Type": "application/javascript", "Cache-Control": "public, max-age=300" },
    });
  }

  return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
});

function generateWidgetJS(chatbotId: string, botName: string, brandColor: string, chatEndpoint: string, apiKey: string): string {
  return `(function(){
  if(document.getElementById('sm-widget-frame'))return;
  var sessionId='sm_'+Math.random().toString(36).substr(2,9)+'_'+Date.now();
  
  var container=document.createElement('div');
  container.id='sm-widget-container';
  container.innerHTML=\`
    <style>
      #sm-widget-btn{position:fixed;bottom:20px;right:20px;width:60px;height:60px;border-radius:50%;background:${brandColor};border:none;cursor:pointer;box-shadow:0 4px 20px rgba(0,0,0,0.2);display:flex;align-items:center;justify-content:center;z-index:99999;transition:transform .2s}
      #sm-widget-btn:hover{transform:scale(1.1)}
      #sm-widget-btn svg{width:28px;height:28px;fill:white}
      #sm-widget-panel{position:fixed;bottom:90px;right:20px;width:380px;max-width:calc(100vw - 40px);height:520px;max-height:calc(100vh - 120px);border-radius:16px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.2);z-index:99999;display:none;flex-direction:column;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
      #sm-widget-panel.open{display:flex}
      .sm-header{background:${brandColor};padding:16px;display:flex;align-items:center;gap:12px}
      .sm-header-avatar{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center}
      .sm-header-avatar svg{width:20px;height:20px;fill:white}
      .sm-header-info{flex:1;color:white}
      .sm-header-name{font-weight:600;font-size:14px}
      .sm-header-status{font-size:11px;opacity:0.8}
      .sm-close{background:none;border:none;color:white;cursor:pointer;opacity:0.7;font-size:20px;padding:4px}
      .sm-close:hover{opacity:1}
      .sm-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:8px}
      .sm-msg{max-width:85%;padding:10px 14px;border-radius:16px;font-size:13px;line-height:1.5;word-wrap:break-word}
      .sm-msg.bot{background:#f1f3f5;border-top-left-radius:4px;align-self:flex-start;color:#1a1a1a}
      .sm-msg.user{background:${brandColor};color:white;border-top-right-radius:4px;align-self:flex-end}
      .sm-msg.typing{color:#999;font-style:italic}
      .sm-input-area{padding:12px;border-top:1px solid #e9ecef;display:flex;gap:8px}
      .sm-input{flex:1;border:1px solid #dee2e6;border-radius:24px;padding:8px 16px;font-size:13px;outline:none;font-family:inherit}
      .sm-input:focus{border-color:${brandColor}}
      .sm-send{width:36px;height:36px;border-radius:50%;background:${brandColor};border:none;cursor:pointer;display:flex;align-items:center;justify-content:center}
      .sm-send:disabled{opacity:0.5;cursor:not-allowed}
      .sm-send svg{width:16px;height:16px;fill:white}
      .sm-welcome{text-align:center;padding:40px 20px;color:#868e96}
      .sm-welcome h3{margin:0 0 8px;font-size:16px;color:#1a1a1a}
      .sm-welcome p{margin:0;font-size:13px}
    </style>
    <button id="sm-widget-btn" aria-label="Chat">
      <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/></svg>
    </button>
    <div id="sm-widget-panel">
      <div class="sm-header">
        <div class="sm-header-avatar"><svg viewBox="0 0 24 24"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1.07A7 7 0 0 1 14 23h-4a7 7 0 0 1-6.93-4H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2zM9 17a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg></div>
        <div class="sm-header-info"><div class="sm-header-name">${botName.replace(/'/g, "\\'")}</div><div class="sm-header-status">Online</div></div>
        <button class="sm-close" id="sm-close-btn">&times;</button>
      </div>
      <div class="sm-messages" id="sm-messages">
        <div class="sm-welcome">
          <h3>Hi there! 👋</h3>
          <p>How can we help you today?</p>
        </div>
      </div>
      <div class="sm-input-area">
        <input class="sm-input" id="sm-input" placeholder="Type a message..." autocomplete="off"/>
        <button class="sm-send" id="sm-send-btn" disabled>
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>
    </div>
  \`;
  document.body.appendChild(container);

  var btn=document.getElementById('sm-widget-btn');
  var panel=document.getElementById('sm-widget-panel');
  var closeBtn=document.getElementById('sm-close-btn');
  var input=document.getElementById('sm-input');
  var sendBtn=document.getElementById('sm-send-btn');
  var messagesDiv=document.getElementById('sm-messages');
  var messages=[];
  var isLoading=false;
  var conversationId=null;

  btn.onclick=function(){panel.classList.toggle('open');if(panel.classList.contains('open'))input.focus()};
  closeBtn.onclick=function(){panel.classList.remove('open')};
  input.oninput=function(){sendBtn.disabled=!input.value.trim()||isLoading};
  input.onkeypress=function(e){if(e.key==='Enter'&&!sendBtn.disabled)sendMessage()};
  sendBtn.onclick=sendMessage;

  function addMsg(role,text){
    if(messages.length===0){var w=messagesDiv.querySelector('.sm-welcome');if(w)w.remove()}
    var d=document.createElement('div');
    d.className='sm-msg '+(role==='user'?'user':'bot');
    d.textContent=text;
    messagesDiv.appendChild(d);
    messagesDiv.scrollTop=messagesDiv.scrollHeight;
    return d;
  }

  async function sendMessage(){
    var text=input.value.trim();
    if(!text||isLoading)return;
    input.value='';sendBtn.disabled=true;isLoading=true;
    messages.push({role:'user',content:text});
    addMsg('user',text);
    var typingEl=addMsg('bot','Thinking...');
    typingEl.classList.add('typing');

    try{
      var resp=await fetch('${chatEndpoint}',{
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer ${apiKey}'},
        body:JSON.stringify({chatbot_id:'${chatbotId}',session_id:sessionId,messages:messages,conversation_id:conversationId})
      });
      if(!resp.ok)throw new Error('Failed');
      
      var reader=resp.body.getReader();
      var decoder=new TextDecoder();
      var assistantText='';
      var buf='';
      typingEl.classList.remove('typing');
      typingEl.textContent='';

      while(true){
        var chunk=await reader.read();
        if(chunk.done)break;
        buf+=decoder.decode(chunk.value,{stream:true});
        var nl;
        while((nl=buf.indexOf('\\n'))!==-1){
          var line=buf.slice(0,nl);buf=buf.slice(nl+1);
          if(line.startsWith('data: ')){
            var json=line.slice(6).trim();
            if(json==='[DONE]'){
              // Extract conversation_id from special event
              continue;
            }
            try{
              var parsed=JSON.parse(json);
              if(parsed.conversation_id)conversationId=parsed.conversation_id;
              var c=parsed.choices&&parsed.choices[0]&&parsed.choices[0].delta&&parsed.choices[0].delta.content;
              if(c){assistantText+=c;typingEl.textContent=assistantText.replace(/\\[CONFIDENCE:.*?\\]/g,'').trim()}
            }catch(e){}
          }
        }
      }
      var cleanText=assistantText.replace(/\\[CONFIDENCE:.*?\\]/g,'').trim();
      messages.push({role:'assistant',content:cleanText});
    }catch(e){
      typingEl.classList.remove('typing');
      typingEl.textContent='Sorry, something went wrong. Please try again.';
    }
    isLoading=false;
    sendBtn.disabled=!input.value.trim();
  }
})();`;
}
