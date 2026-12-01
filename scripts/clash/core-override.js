function main(config) {
  // 1. 核心全局参数与 GeoX 数据库
  config["ipv6"] = true;
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["find-process-mode"] = "strict";
  config["global-client-fingerprint"] = "chrome";
  config["geodata-mode"] = true;
  config["geo-auto-update"] = true;
  config["geo-update-interval"] = 168;
  config["geox-url"] = {
    geoip: "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/geoip.dat",
    geosite: "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/geosite.dat",
    asn: "https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/GeoLite2-ASN.mmdb",
  };
  config["profile"] = { "store-selected": true, "store-fake-ip": true };

  // 2. 流量嗅探
  config["sniffer"] = {
    enable: true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "override-destination": true,
    sniff: {
      HTTP: { ports: [80, "8080-8880"], "override-destination": true },
      TLS: { ports: [443, 8443] },
      QUIC: { ports: [443, 8443] },
    },
    "skip-domain": ["Mijia Cloud", "+.push.apple.com", "+.apple.com"],
  };

  // 3. 双轨防泄露 DNS
  const cnDoh = ["https://223.5.5.5/dns-query", "https://120.53.53.53/dns-query"];
  const foreignDoh = ["https://1.1.1.1/dns-query", "https://8.8.8.8/dns-query"];
  config["dns"] = {
    enable: true,
    ipv6: false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "respect-rules": true,
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    "proxy-server-nameserver": cnDoh,
    "direct-nameserver": cnDoh,
    "nameserver-policy": {
      "geosite:private,cn,apple-cn,microsoft@cn,steam@cn,category-games@cn,category-game-platforms-download,category-public-tracker": cnDoh,
      "+.magichub.top,+.steamcontent.com,+.steamserver.net": cnDoh,
      "geosite:geolocation-!cn,openai,anthropic,disney,netflix,primevideo,tiktok,reddit,linkedin,paypal,binance,bybit,okx,steam": foreignDoh,
    },
    nameserver: cnDoh,
    fallback: foreignDoh,
    "fallback-filter": {
      geoip: true,
      "geoip-code": "CN",
      ipcidr: ["240.0.0.0/4", "0.0.0.0/32"],
    },
    "fake-ip-filter": [
      "*.lan", "*.local", "*.localdomain", "+.home.arpa", "+.direct",
      "+.ts.net", "+.tailscale.com", "+.tailscale.io",
      "+.msftconnecttest.com", "+.msftncsi.com", "captive.apple.com", "connectivitycheck.gstatic.com",
      "time.*.com", "time.*.gov", "time.*.apple.com", "ntp.*.com", "+.pool.ntp.org",
      "localhost.ptlogin2.qq.com", "+.music.163.com", "+.y.qq.com",
      "+.steamcontent.com", "+.steamserver.net", "+.xboxlive.com", "+.nintendo.net", "+.playstation.net",
      "+.stun.*.*", "+.stun.*.*.*",
    ],
  };

  // 4. 机场懒加载休眠 + 隐藏底层微组
  if (Array.isArray(config["proxy-groups"])) {
    for (const g of config["proxy-groups"]) {
      const name = String(g.name || "");
      if (/^(Host_|Self_|FB_|Air_)/.test(name)) g.hidden = true;
      if (/^(✈️ 机场|Air_)/.test(name)) g.lazy = true;
    }
  }

  // 5. 外部规则集统一经日常代理更新
  if (config["rule-providers"] && typeof config["rule-providers"] === "object") {
    for (const key of Object.keys(config["rule-providers"])) {
      config["rule-providers"][key].proxy = "🚀 日常代理";
    }
  }

  return config;
}


