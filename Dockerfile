FROM p21p19503542001.azurecr.io/fcc/oncloud:6.2.4.0

USER root

COPY target/client.fcc.oncloud.jar /external/classpath/client.fcc.oncloud.jar
COPY oncloud/lib/*.jar /external/classpath
COPY doc_root/content /static/content
COPY doc_root/config /static/config
COPY warcontent/content/js /static/content/js
COPY warcontent/content/js-src /static/content/js-src

USER finastra
ENTRYPOINT [ "java", "-Djava.security.egd=file:/dev/urandom", "-cp", "app.jar", "-DlogLevel=DEBUG", "-DlogRoot=/static", "-DapplicationRoot=/static",  "-Dloader.path=/external/classpath","org.springframework.boot.loader.PropertiesLauncher"]