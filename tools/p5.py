import sys,json;sys.path.insert(0,'/tmp/k')
from tts import *
P=[('Go to the window!', '/window|win\\b|wind/'), ('Wake up! Fire!', '/wake|week|fire|awake/'), ('There is a fire!', '/fire|far|there is/'), ('Run to the river!', '/river|run|ever/'), ('The fire is big!', '/big|pig|fire/'), ('Dig a hole here!', '/dig|hole|whole|here|deep/'), ('Where is the cheese?', "/cheese|where|chis|she's/"), ('The city is on fire!', '/city|fire|sit/'), ('Pull down the houses!', '/pull|down|house|full/'), ('Pull down the red house!', '/\\bred\\b|\\bread\\b|\\brad\\b|\\bred\\w*|wreck|rent/'), ('Pull down the blue house!', '/blue|blew|below|blu/'), ('Pull down the green house!', '/green|grin|grain|grey|greet|cream/'), ('Pull down the white house!', '/white|why|wide|wild|wait|wife|right|quite/'), ('Pull down the yellow house!', '/yellow|hello|yell|jello|mellow/'), ('Corre, corre!', '/corr|cor|core|car|curry|gor|kor|quor|run|call/'), ('Mira!', '/mira|mir|mee|mere|meera|miller|near a|mi ra|miracle/')]
out=[]
for i,(t,k) in enumerate(P):
    for v in('af_heart','ef_dora','em_alex'):
        a,r=wav(t,v,.9,'es' if t in('Mira!','Corre, corre!') else 'en-us'); n=int(len(a)*16000/r); a=np.interp(np.linspace(0,len(a)-1,n),np.arange(len(a)),a); pad=1600; a=np.concatenate([np.zeros(pad),a,np.zeros(pad)])+np.random.randn(n+2*pad)*.004; fn=f'q{i}_{v}.f32'; (a*.35).astype(np.float32).tofile('/tmp/w16/'+fn); out.append([t,k,v,fn])
json.dump(out,open('/tmp/w16/list.json','w'))
