'use strict'
var http = require('http')
var request = require('../index')
var tape = require('tape')

tape('bind to invalid address', function (t) {
  request.get({
    uri: 'http://www.google.com',
    localAddress: '1.2.3.4'
  }, function (err, res) {
    t.notEqual(err, null)
    t.ok(err.code === 'EADDRNOTAVAIL' || err.code === 'EINVAL')
    t.equal(res, undefined)
    t.end()
  })
})

tape('bind to local address', function (t) {
  request.get({
    uri: 'http://www.google.com',
    localAddress: '127.0.0.1'
  }, function (err, res) {
    t.notEqual(err, null)
    t.equal(res, undefined)
    t.end()
  })
})

tape('bind to local address on redirect', function (t) {
  var localAddress = '127.0.0.1'
  var server = http.createServer(function (req, res) {
    if (req.url === '/redirect') {
      res.writeHead(302, { location: '/done' })
      res.end()
      return
    }
    res.end('ok')
  })

  server.listen(0, localAddress, function () {
    request.get({
      uri: 'http://' + localAddress + ':' + server.address().port + '/redirect',
      localAddress: localAddress
    }, function (err, res) {
      t.equal(err, null)
      t.equal(res.request.localAddress, localAddress)
      server.close(function () {
        t.end()
      })
    })
  })
})
