# bld.sh N люди.. -- вещи..   собрать модели, людей упростить вдвое
N=$1; shift; P=(); T=(); w=p; for a in "$@"; do [ "$a" = "--" ] && { w=t; continue; }; [ $w = p ] && P+=($a) || T+=($a); done
mkdir -p /tmp/m$N; ONLY=$(IFS=,; echo "${P[*]},${T[*]}") /tmp/bv/bin/python /home/user/gorod-yazykov/blender/ages.py -- /tmp/m$N > /tmp/m$N/log 2>&1 || tail -5 /tmp/m$N/log
for a in "${P[@]}" "${T[@]}"; do [ -f /tmp/m$N/$a.glb ] && cp /tmp/m$N/$a.glb /home/user/gorod-yazykov/docs/models/ || echo MISSING $a; done
cd /tmp/gt && node s.mjs .5 "${P[@]}" > /dev/null && for a in "${P[@]}"; do cp out/$a.glb /home/user/gorod-yazykov/docs/models/; done; echo ok $N
