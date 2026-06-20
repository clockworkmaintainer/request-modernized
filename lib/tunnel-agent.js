'use strict'

var http = require('http')
var https = require('https')
var tls = require('tls')

function copy (obj) {
  var target = {}
  Object.keys(obj || {}).forEach(function (key) {
    target[key] = obj[key]
  })
  return target
}

function proxyHeaders (proxy) {
  var headers = copy(proxy.headers)
  if (proxy.proxyAuth && !headers['Proxy-Authorization']) {
    headers['Proxy-Authorization'] = 'Basic ' + Buffer.from(proxy.proxyAuth).toString('base64')
  }
  return headers
}

function createConnectRequest (proxyIsHttps, connectOptions, callback) {
  var requestFn = proxyIsHttps ? https.request : http.request
  var req = requestFn(connectOptions)

  req.once('connect', function (res, socket, head) {
    if (res.statusCode !== 200) {
      socket.destroy()
      callback(new Error('tunneling socket could not be established, statusCode=' + res.statusCode))
      return
    }

    if (head && head.length) {
      socket.unshift(head)
    }

    callback(null, socket)
  })

  req.once('error', callback)
  req.end()
}

function createTunnelAgent (proxyIsHttps, endpointIsHttps, options) {
  var Agent = endpointIsHttps ? https.Agent : http.Agent
  var agent = new Agent(options)
  var proxy = copy(options.proxy)
  var agentOptions = copy(options)

  agent.createConnection = function (requestOptions, callback) {
    var host = requestOptions.host || requestOptions.hostname
    var port = requestOptions.port || (endpointIsHttps ? 443 : 80)
    var connectOptions = {
      host: proxy.host || proxy.hostname,
      hostname: proxy.host || proxy.hostname,
      port: proxy.port || (proxyIsHttps ? 443 : 80),
      method: 'CONNECT',
      path: host + ':' + port,
      headers: proxyHeaders(proxy),
      agent: false
    }

    createConnectRequest(proxyIsHttps, connectOptions, function (err, socket) {
      if (err) {
        callback(err)
        return
      }

      if (!endpointIsHttps) {
        callback(null, socket)
        return
      }

      var tlsOptions = copy(agentOptions)
      tlsOptions.socket = socket
      tlsOptions.host = host
      tlsOptions.servername = requestOptions.servername || host
      tlsOptions.port = port
      delete tlsOptions.proxy

      callback(null, tls.connect(tlsOptions))
    })
  }

  return agent
}

exports.httpOverHttp = function (options) {
  return createTunnelAgent(false, false, options)
}

exports.httpsOverHttp = function (options) {
  return createTunnelAgent(false, true, options)
}

exports.httpOverHttps = function (options) {
  return createTunnelAgent(true, false, options)
}

exports.httpsOverHttps = function (options) {
  return createTunnelAgent(true, true, options)
}
